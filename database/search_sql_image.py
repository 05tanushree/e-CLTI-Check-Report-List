import os

def main():
    root = r"d:\MCA\MCA-IV\e-clti\database"
    if not os.path.exists(root):
        print("Database folder not found at", root)
        return
    for dirpath, _, filenames in os.walk(root):
        for f in filenames:
            if f.endswith(".sql"):
                path = os.path.join(dirpath, f)
                with open(path, "r", encoding="utf-8", errors="ignore") as file:
                    for idx, line in enumerate(file):
                        if "image" in line.lower():
                            print(f"{f} Line {idx+1}: {line.strip()}")

if __name__ == "__main__":
    main()
