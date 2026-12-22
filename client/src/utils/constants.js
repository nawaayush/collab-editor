export const LANGUAGES = [
  { id: 'javascript', label: 'JavaScript', monaco: 'javascript', piston: 'javascript', extension: '.js' },
  { id: 'python', label: 'Python', monaco: 'python', piston: 'python', extension: '.py' },
  { id: 'cpp', label: 'C++', monaco: 'cpp', piston: 'cpp', extension: '.cpp' },
  { id: 'java', label: 'Java', monaco: 'java', piston: 'java', extension: '.java' },
]

export const DEFAULT_CODE = {
  javascript: `// Welcome to Collab Editor!
// Start coding together in real-time

function greet(name) {
  return \`Hello, \${name}! 👋\`
}

console.log(greet('World'))

// Try editing this code with others!
const numbers = [1, 2, 3, 4, 5]
const doubled = numbers.map(n => n * 2)
console.log('Doubled:', doubled)`,

  python: `# Welcome to Collab Editor!
# Start coding together in real-time

def greet(name):
    return f"Hello, {name}! 👋"

print(greet("World"))

# Try editing this code with others!
numbers = [1, 2, 3, 4, 5]
doubled = [n * 2 for n in numbers]
print("Doubled:", doubled)`,

  cpp: `// Welcome to Collab Editor!
// Start coding together in real-time

#include <iostream>
#include <vector>
#include <algorithm>

int main() {
    std::cout << "Hello, World! 👋" << std::endl;

    // Try editing this code with others!
    std::vector<int> numbers = {1, 2, 3, 4, 5};
    std::vector<int> doubled;
    std::transform(numbers.begin(), numbers.end(), std::back_inserter(doubled),
                   [](int n) { return n * 2; });

    std::cout << "Doubled: ";
    for (int n : doubled) std::cout << n << " ";
    std::cout << std::endl;

    return 0;
}`,

  java: `// Welcome to Collab Editor!
// Start coding together in real-time

public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World! 👋");

        // Try editing this code with others!
        int[] numbers = {1, 2, 3, 4, 5};
        int[] doubled = new int[numbers.length];

        for (int i = 0; i < numbers.length; i++) {
            doubled[i] = numbers[i] * 2;
        }

        System.out.print("Doubled: ");
        for (int n : doubled) System.out.print(n + " ");
        System.out.println();
    }
}`,
}

export const PISTON_API_URL = 'https://emkc.org/api/v2/piston/execute'

export const PISTON_LANGUAGE_VERSIONS = {
  javascript: '18.15.0',
  python: '3.10.0',
  cpp: '10.2.0',
  java: '15.0.2',
}

export const AVATAR_COLORS = [
  '#ff6b6b',
  '#4ecdc4',
  '#ffe66d',
  '#a8e6cf',
  '#ff8b94',
  '#c7ceea',
  '#ffd93d',
  '#6bcb77',
  '#f6bd60',
  '#845ec2',
  '#d65db1',
  '#00bbf9',
]

export function getInitials(username) {
  return username
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function getAvatarColor(userId) {
  let hash = 0
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash)
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}