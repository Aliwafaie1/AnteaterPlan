from collections import deque

class PrerequisiteGraph:

    def __init__(self):
        self.adjacency_list: dict[str, list[str]] = {}

    def add_course(self, course: str) -> None:
        if course not in self.adjacency_list:
            self.adjacency_list[course] = []

    def add_prerequisite(
        self, prerequisite: str, course: str
    ) -> None:
        self.add_course(prerequisite)
        self.add_course(course)

        if course not in self.adjacency_list[prerequisite]:
            self.adjacency_list[prerequisite].append(course)

    def get_dependents(self, course: str) -> list[str]:
        return self.adjacency_list.get(course, []).copy()

    def get_courses(self) -> list[str]:
        return list(self.adjacency_list.keys())
    
    def calculate_in_degrees(self) -> dict[str, int]:
        in_degrees = {
            course: 0 for course in self.adjacency_list
        }

        for dependents in self.adjacency_list.values():
            for course in dependents:
                in_degrees[course] += 1

        return in_degrees
    
    def topological_sort(self) -> list[str]:
        in_degrees = self.calculate_in_degrees()

        queue = deque(
            course
            for course, degree in in_degrees.items()
            if degree == 0
        )

        result = []

        while queue:
            course = queue.popleft()
            result.append(course)

            for dependent in self.adjacency_list[course]:
                in_degrees[dependent] -= 1

                if in_degrees[dependent] == 0:
                    queue.append(dependent)

        if len(result) != len(self.adjacency_list):
            raise ValueError(
                "Circular prerequisite dependency detected."
            )

        return result
