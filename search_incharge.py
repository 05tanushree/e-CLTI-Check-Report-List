import os

def main():
    root = r"d:\MCA\MCA-IV\e-clti"
    for dirpath, _, filenames in os.walk(root):
        for f in filenames:
            if f.endswith((".py", ".js", ".html")):
                # skip virtual env or backend dependencies
                if "venv" in dirpath or ".venv" in dirpath or "node_modules" in dirpath:
                    continue
                path = os.path.join(dirpath, f)
                with open(path, "r", encoding="utf-8", errors="ignore") as file:
                    for idx, line in enumerate(file):
                        if "incharge" in line.lower():
                            print(f"{path} Line {idx+1}: {line.strip()}")

if __name__ == "__main__":
    main()
