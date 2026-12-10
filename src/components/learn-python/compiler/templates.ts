export type CompilerTemplate = {
  id: string;
  label: string;
  blurb: string;
  code: string;
  stdin?: string;
  seedDemo?: boolean;
  /** Shown in the public gallery under the compiler. */
  gallery?: boolean;
};

export const COMPILER_TEMPLATES: CompilerTemplate[] = [
  {
    id: "hello",
    label: "Hello + Visualize",
    blurb: "Tiny starter — print, a list, then step through with Visualize.",
    gallery: true,
    code: 'print("Mentr Python compiler — visualize this code")\ntopic = "visualize"\nsteps = ["write", "run", "learn"]\nprint(topic, steps)\n',
  },
  {
    id: "input",
    label: "Reading input()",
    blurb: "Pause at input() and type answers like a real terminal.",
    gallery: true,
    code: 'name = input("What is your name? ")\nage = int(input("How old are you? "))\nprint(f"Hi {name}! Next year you will be {age + 1}.")\n',
    stdin: "Aarav\n12\n",
  },
  {
    id: "loop",
    label: "Times table loop",
    blurb: "for-range loop that prints a multiplication table.",
    gallery: true,
    code: 'n = 7\nfor i in range(1, 11):\n    print(f"{n} x {i:>2} = {n * i}")\n',
  },
  {
    id: "if",
    label: "Grade with if / elif",
    blurb: "Branching on marks to assign a letter grade.",
    gallery: true,
    code: 'marks = 82\n\nif marks >= 90:\n    grade = "A+"\nelif marks >= 75:\n    grade = "A"\nelif marks >= 60:\n    grade = "B"\nelse:\n    grade = "C"\n\nprint("Marks:", marks, "Grade:", grade)\n',
  },
  {
    id: "list",
    label: "Lists and functions",
    blurb: "A small function over a list — max, sum, average.",
    gallery: true,
    code: 'def average(numbers):\n    return sum(numbers) / len(numbers)\n\nscores = [78, 92, 85, 64, 99]\nprint("Scores:", scores)\nprint("Highest:", max(scores))\nprint("Average:", round(average(scores), 1))\n',
  },
  {
    id: "random",
    label: "Dice game (random)",
    blurb: "Roll five dice with the random module.",
    gallery: true,
    code: 'import random\n\nrolls = [random.randint(1, 6) for _ in range(5)]\nprint("You rolled:", rolls)\nprint("Total:", sum(rolls))\nif 6 in rolls:\n    print("Lucky six!")\n',
  },
  {
    id: "pattern",
    label: "Star pattern",
    blurb: "Nested loops that draw a centred triangle of stars.",
    gallery: true,
    code: 'rows = 5\nfor i in range(1, rows + 1):\n    print(" " * (rows - i) + "*" * (2 * i - 1))\n',
  },
  {
    id: "packages",
    label: "Folders + imports",
    blurb: "Multi-file project: greetings/ and maths/ packages with real imports.",
    gallery: true,
    seedDemo: true,
    code: `from greetings.hello import hello
from maths.score import average

name = "Aarav"
marks = [18, 20, 16]
print(hello(name))
print("Average", average(marks))
`,
  },
  {
    id: "quiz",
    label: "Number guessing quiz",
    blurb: "Mini quiz with input(), int(), and if/else feedback.",
    gallery: true,
    code: 'secret = 7\nguess = int(input("Guess a number from 1 to 10: "))\nif guess == secret:\n    print("Correct!")\nelif guess < secret:\n    print("Too low.")\nelse:\n    print("Too high.")\n',
    stdin: "4\n",
  },
  {
    id: "dict",
    label: "Student marks dict",
    blurb: "Store marks in a dict and look up by name.",
    gallery: true,
    code: 'marks = {"Aarav": 88, "Diya": 92, "Kabir": 76}\nname = input("Whose marks? ")\nif name in marks:\n    print(name, "scored", marks[name])\nelse:\n    print("No record for", name)\n',
    stdin: "Diya\n",
  },
  {
    id: "fizzbuzz",
    label: "FizzBuzz",
    blurb: "Classic interview warm-up — modulo and string building.",
    gallery: true,
    code: 'for n in range(1, 21):\n    if n % 15 == 0:\n        print("FizzBuzz")\n    elif n % 3 == 0:\n        print("Fizz")\n    elif n % 5 == 0:\n        print("Buzz")\n    else:\n        print(n)\n',
  },
  {
    id: "palindrome",
    label: "Palindrome check",
    blurb: "Compare a string to its reverse.",
    gallery: true,
    code: 'word = input("Enter a word: ").strip().lower()\nif word == word[::-1]:\n    print(word, "is a palindrome")\nelse:\n    print(word, "is not a palindrome")\n',
    stdin: "radar\n",
  },
  {
    id: "plot",
    label: "Matplotlib plot",
    blurb: "How: open this → Run. The chart appears in Output (Colab-style). First run downloads matplotlib.",
    gallery: true,
    code: `import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(0, 2 * np.pi, 200)
plt.figure(figsize=(6, 3.5))
plt.plot(x, np.sin(x), label="sin")
plt.plot(x, np.cos(x), label="cos")
plt.title("Sine and cosine")
plt.xlabel("x")
plt.ylabel("y")
plt.legend()
plt.grid(True, alpha=0.3)
plt.tight_layout()
plt.show()
`,
  },
  {
    id: "pandas-plot",
    label: "Pandas + bar chart",
    blurb: "How: Run to print a table and a bar chart. Or File → Upload data, then pandas.read_csv(\"data/…\").",
    gallery: true,
    code: `import pandas as pd
import matplotlib.pyplot as plt

df = pd.DataFrame({
    "city": ["Bengaluru", "Mumbai", "Delhi", "Hyderabad"],
    "students": [42, 35, 28, 31],
})
print(df.to_string(index=False))

plt.figure(figsize=(6, 3.5))
plt.bar(df["city"], df["students"], color="#3d84c6")
plt.title("Students by city")
plt.ylabel("Count")
plt.xticks(rotation=15)
plt.tight_layout()
plt.show()
`,
  },
  {
    id: "sklearn",
    label: "sklearn classify (Iris)",
    blurb: "How: turn on Power (toolbar), optional File → Load scientific stack, then Run. Fit + scatter plot in Output.",
    gallery: true,
    code: `from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import accuracy_score
import matplotlib.pyplot as plt

iris = load_iris()
X_train, X_test, y_train, y_test = train_test_split(
    iris.data, iris.target, test_size=0.3, random_state=42
)
model = KNeighborsClassifier(n_neighbors=3)
model.fit(X_train, y_train)
pred = model.predict(X_test)
print("Accuracy:", round(accuracy_score(y_test, pred), 3))

plt.figure(figsize=(5, 4))
plt.scatter(iris.data[:, 0], iris.data[:, 1], c=iris.target, cmap="viridis", s=18)
plt.xlabel(iris.feature_names[0])
plt.ylabel(iris.feature_names[1])
plt.title("Iris — first two features")
plt.tight_layout()
plt.show()
`,
  },
];

export const DEFAULT_TEMPLATE = COMPILER_TEMPLATES[0];

export const GALLERY_TEMPLATES = COMPILER_TEMPLATES.filter((t) => t.gallery !== false);

export function getCompilerTemplate(id: string): CompilerTemplate | undefined {
  return COMPILER_TEMPLATES.find((t) => t.id === id);
}
