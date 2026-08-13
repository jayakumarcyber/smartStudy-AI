import ast
import os
import sys

def check_files():
    backend_dir = r"d:\Smartstudy AI\smartstudy-ai\backend\app"
    errors = []
    total_files = 0

    for root, dirs, files in os.walk(backend_dir):
        for f in files:
            if f.endswith(".py"):
                total_files += 1
                full_path = os.path.join(root, f)
                try:
                    with open(full_path, "r", encoding="utf-8") as fp:
                        ast.parse(fp.read(), filename=full_path)
                except SyntaxError as se:
                    errors.append(f"SyntaxError in {full_path}:{se.lineno}: {se.msg}")
                except Exception as ex:
                    errors.append(f"Error reading {full_path}: {ex}")

    print(f"Scanned {total_files} Python source files in app/.")
    if errors:
        print(f"Found {len(errors)} syntax/parsing issues:")
        for err in errors:
            print(f"  - {err}")
    else:
        print("[OK] All 100% of app/ Python source files parse cleanly with 0 syntax errors!")

if __name__ == "__main__":
    check_files()
