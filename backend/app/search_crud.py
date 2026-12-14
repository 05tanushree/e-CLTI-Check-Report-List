def main():
    path = r"d:\MCA\MCA-IV\e-clti\backend\app\crud.py"
    with open(path, "r", encoding="utf-8") as f:
        for idx, line in enumerate(f):
            if "image" in line.lower():
                print(f"Line {idx+1}: {line.strip()}")

if __name__ == "__main__":
    main()
