"""End of term for Ms. Rivera's intro to programming class."""

from gradebook import Gradebook
from grading import Assignment, letter_grade


def main() -> None:
    book = Gradebook([
        Assignment("Homework", max_points=20, weight=20),
        Assignment("Quiz", max_points=30, weight=20),
        Assignment("Project", max_points=40, weight=25),
        Assignment("Exam", max_points=60, weight=35),
    ])
    scores = {
        "Maya": (18, 27, 36, 54),
        "Liam": (19, 29, 39, 58),
        "Omar": (16, 22, 30, 45),
        "Zoe": (20, 26, 0, 50),
    }
    for student, points in scores.items():
        for assignment, earned in zip(book.assignments, points):
            book.record(student, assignment.name, earned)

    names = [a.name for a in book.assignments]
    print("student  " + "".join(f"{n:>10}" for n in names) + "     final")
    for line in book.report():
        cells = "".join(f"{line.percents[n]:>9.1f}%" for n in names)
        print(f"{line.student:8} {cells}   {line.final:5.1f}%  {line.letter}")

    average = book.class_average()
    print(f"\nclass average: {average}% ({letter_grade(average)})")


if __name__ == "__main__":
    main()
