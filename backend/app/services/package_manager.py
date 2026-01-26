# backend/app/services/package_manager.py
import sys
import subprocess
import ast
import logging
import importlib.util

logger = logging.getLogger("uvicorn")

def get_required_packages(code: str) -> set[str]:
    """Parse Python code to find imported modules."""
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return set()
        
    imports = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for name in node.names:
                imports.add(name.name.split('.')[0])
        elif isinstance(node, ast.ImportFrom):
            if node.module:
                imports.add(node.module.split('.')[0])
    
    # Filter out standard library modules
    # This is a heuristic, better to check if it's importable
    return imports

def is_standard_module(module_name: str) -> bool:
    if module_name in sys.builtin_module_names:
        return True
    try:
        spec = importlib.util.find_spec(module_name)
        if spec is None:
            return False
        # If it's in site-packages, it's likely 3rd party
        if 'site-packages' in (spec.origin or ''):
            return False
        return True
    except (ImportError, ValueError):
        return False

def install_missing_packages(code: str):
    """Detect and install missing packages."""
    required = get_required_packages(code)
    
    for package in required:
        try:
            # Check if already installed/importable
            if importlib.util.find_spec(package) is not None:
                continue
                
            logger.info(f"Installing missing package: {package}")
            subprocess.check_call([sys.executable, "-m", "pip", "install", package])
            
        except subprocess.CalledProcessError as e:
            logger.error(f"Failed to install {package}: {e}")
            raise Exception(f"Failed to install package {package}")
        except Exception as e:
            # Some standard libs might fail find_spec or other edge cases
            # We ignore and let the code fail at runtime if it's truly missing
            logger.warning(f"Error checking/installing {package}: {e}")
