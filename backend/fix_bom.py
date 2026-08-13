import os

def fix_bom_files():
    backend_dir = r"d:\Smartstudy AI\smartstudy-ai\backend\app"
    fixed_count = 0
    for root, dirs, files in os.walk(backend_dir):
        for f in files:
            if f.endswith(".py"):
                full_path = os.path.join(root, f)
                with open(full_path, "rb") as fp:
                    content = fp.read()
                if content.startswith(b"\xef\xbb\xbf"):
                    clean_content = content[3:]
                    with open(full_path, "wb") as fp:
                        fp.write(clean_content)
                    print(f"Fixed UTF-8 BOM in: {full_path}")
                    fixed_count += 1
    print(f"Total BOM files stripped: {fixed_count}")

if __name__ == "__main__":
    fix_bom_files()
