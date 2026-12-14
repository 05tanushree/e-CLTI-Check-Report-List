import os

def main():
    root = r"d:\MCA\MCA-IV\e-clti\backend\app"
    for dirpath, _, filenames in os.walk(root):
        for f in filenames:
            if f.endswith(".py"):
                path = os.path.join(dirpath, f)
                with open(path, "r", encoding="utf-8", errors="ignore") as file:
                    for idx, line in enumerate(file):
                        if "image" in line.lower() and ("required" in line.lower() or "missing" in line.lower() or "none" in line.lower() or "empty" in line.lower() or "validate" in line.lower()):
                            print(f"{path} Line {idx+1}: {line.strip()}")

if __name__ == "__main__":
    main()
