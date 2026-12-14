import os

def main():
    root = r"d:\MCA\MCA-IV\e-clti\frontend\css"
    for dirpath, _, filenames in os.walk(root):
        for f in filenames:
            if f.endswith(".css"):
                path = os.path.join(dirpath, f)
                with open(path, "r", encoding="utf-8", errors="ignore") as file:
                    content = file.read()
                    if "col" in content or "width" in content:
                        print(f"File {f} mentions column/width")

if __name__ == "__main__":
    main()
