const fs = require('fs/promises');
const path = require('path');

const inputPath = path.join(__dirname, 'students.json');
const outputPath = path.join(__dirname, 'grades.json');

function getLetterGrade(average) {
  if (average >= 90) return 'A';
  if (average >= 80) return 'B';
  if (average >= 70) return 'C';
  if (average >= 60) return 'D';
  return 'F';
}

async function main() {
  try {
    const raw = await fs.readFile(inputPath, 'utf8');
    const students = JSON.parse(raw);

    if (!Array.isArray(students) || students.length !== 5) {
      throw new Error('students.json must contain exactly five students.');
    }

    const results = students.map((student) => {
      if (!student.name || !Array.isArray(student.scores) || student.scores.length !== 3) {
        throw new Error(`Invalid student record: ${JSON.stringify(student)}`);
      }
      const scores = student.scores.map(Number);
      if (scores.some((score) => !Number.isFinite(score) || score < 0 || score > 100)) {
        throw new Error(`Scores for ${student.name} must be numbers from 0 to 100.`);
      }
      const average = Number((scores.reduce((sum, score) => sum + score, 0) / scores.length).toFixed(1));
      return { name: student.name, scores, average, grade: getLetterGrade(average) };
    });

    await fs.writeFile(outputPath, `${JSON.stringify(results, null, 2)}\n`, 'utf8');
    console.table(results.map(({ name, average, grade }) => ({ name, average, grade })));
    console.log(`Saved ${results.length} student results to grades.json`);
  } catch (error) {
    console.error(`Grade calculation failed: ${error.message}`);
    process.exitCode = 1;
  }
}

main();
