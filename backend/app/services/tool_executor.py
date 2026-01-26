# backend/app/services/tool_executor.py
from typing import Dict, Any
import json
import base64
import hashlib
import secrets
import string
import difflib
from urllib.parse import quote, unquote
import uuid
import re
import random
import io
import pypdf
import inspect

def execute_tool(tool_code: str, **kwargs) -> Dict[str, Any]:
    """
    Safely execute tool code with provided inputs.
    Returns the tool's output.
    """
    try:
        # Create a namespace with safe built-ins and modules
        namespace = {
            '__builtins__': {
                '__import__': __import__,  # Enable dynamic imports
                'len': len,
                'str': str,
                'int': int,
                'float': float,
                'bool': bool,
                'list': list,
                'dict': dict,
                'tuple': tuple,
                'range': range,
                'enumerate': enumerate,
                'zip': zip,
                'map': map,
                'filter': filter,
                'min': min,
                'max': max,
                'sum': sum,
                'abs': abs,
                'round': round,
                'isinstance': isinstance,
                'type': type,
                'bytes': bytes,
                'bytearray': bytearray,
                'open': open,
                'print': print,
                'sorted': sorted,
                'reversed': reversed,
                'any': any,
                'all': all,
                'hasattr': hasattr,
                'getattr': getattr,
                'setattr': setattr,
                'Exception': Exception,
                'ValueError': ValueError,
                'TypeError': TypeError,
                'IndexError': IndexError,
                'KeyError': KeyError,
                'ImportError': ImportError,
                'AttributeError': AttributeError,
                'RuntimeError': RuntimeError,
                '__build_class__': __build_class__,  # Required for class definitions (FPDF, etc)
                '__name__': '__main__',  # Some libraries check this
            },
            # Add safe modules
            'json': json,
            'base64': base64,
            'hashlib': hashlib,
            'secrets': secrets,
            'string': string,
            'difflib': difflib,
            'quote': quote,
            'unquote': unquote,
            'uuid': uuid,
            're': re,
            'random': random,
            'io': io,
            'PyPDF2': pypdf,
            'pypdf': pypdf,
        }
        
        # Execute the tool code
        # Capture stdout in case the tool prints instead of returning
        import sys
        from contextlib import redirect_stdout
        
        f = io.StringIO()
        with redirect_stdout(f):
            exec(tool_code, namespace)
            
            # Smart Function Discovery
            # If 'execute' is missing, look for 'main', 'run', or the only function defined
            entry_point = 'execute'
            if entry_point not in namespace:
                candidates = ['main', 'run', 'process', 'handler']
                for c in candidates:
                    if c in namespace:
                        entry_point = c
                        break
                
                # If still not found, check if there is exactly one user-defined function
                if entry_point not in namespace:
                    functions = [obj for name, obj in namespace.items() 
                               if inspect.isfunction(obj) and obj.__module__ == None] # __module__ is None for exec-ed functions usually
                    if len(functions) == 1:
                        # Find the name of this function
                        for name, obj in namespace.items():
                             if obj == functions[0]:
                                 entry_point = name
                                 break

            if entry_point not in namespace:
                return {
                    "success": False,
                    "error": "Tool code must define an 'execute', 'main', or 'run' function"
                }

            # Introspect the execute function to handle flexible inputs
            func = namespace[entry_point]
            sig = inspect.signature(func)
            func_args = {}
            params = list(sig.parameters.values())
            
            # prioritized inputs from system
            primary_input = kwargs.get('input_file') or kwargs.get('input_data')
            
            for i, param in enumerate(params):
                name = param.name
                
                # 1. Check exact match
                if name in kwargs:
                    func_args[name] = kwargs[name]
                    continue
                    
                # 2. Check for smart mappings
                if name == 'input_data' and 'input_file' in kwargs:
                    func_args[name] = kwargs['input_file']
                    continue
                if name == 'input_file' and 'input_data' in kwargs:
                    func_args[name] = kwargs['input_data']
                    continue
                    
                # 3. Handle specific commonly used names by AI
                if name in ['input', 'data', 'file', 'content', 'text', 'string', 'blob']:
                     if primary_input is not None:
                         func_args[name] = primary_input
                         continue
                
                # 4. Fallback: If it's the first argument and we have a primary input, use it
                if i == 0 and primary_input is not None and name not in func_args:
                    func_args[name] = primary_input
                    continue
                
                # 5. Handle kwargs
                if param.kind == param.VAR_KEYWORD:
                    func_args.update(kwargs)
                    
            # Execute
            result = func(**func_args)
        
        # Capture printed output if result is None
        printed_output = f.getvalue().strip()
        if result is None and printed_output:
            result = printed_output
        
        # Handle complex objects (like DataFrames) that generated code might return
        # Attempt to convert DataFrame/Series to JSON/Dict automatically
        v = result
        if hasattr(v, 'to_dict'):
            result = v.to_dict()
        elif hasattr(v, 'to_json'):
             # If it returns json string, parse it back to dict if possible for cleaner API response
             try:
                 json_str = v.to_json()
                 result = json.loads(json_str) 
             except:
                 result = v.to_json()
        elif hasattr(v, 'tolist'): # Numpy arrays
            result = v.tolist()

        # Helper to recursively encode bytes
        def encode_bytes(obj):
            if isinstance(obj, bytes):
                return base64.b64encode(obj).decode('utf-8')
            if isinstance(obj, dict):
                return {k: encode_bytes(v) for k, v in obj.items()}
            if isinstance(obj, list):
                return [encode_bytes(i) for i in obj]
            return obj
            
        result = encode_bytes(result)
        
        # Auto-wrap result if it doesn't match expected schema
        if not isinstance(result, dict) or 'success' not in result:
             return {
                "success": True,
                "output": result
            }
            
        return result
        
    except Exception as e:
        return {
            "success": False,
            "error": f"Execution error: {str(e)}"
        }
