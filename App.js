import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Button, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ButtonGroup } from 'react-native-elements';

const Stack = createNativeStackNavigator();

// SAMPLE DATA
const quizData = [
  {
    prompt: "The sky is blue.",
    type: "true-false",
    choices: ["True", "False"],
    correct: 0
  },
  {
    prompt: "What is 5 + 3?",
    type: "multiple-choice",
    choices: ["5", "6", "7", "8"],
    correct: 3
  },
  {
    prompt: "Which of these are programming languages?",
    type: "multiple-answer",
    choices: ["HTML", "Python", "Banana", "JavaScript"],
    correct: [1, 3]
  }
];

// QUESTION COMPONENT
export function Question({ route, navigation }) {
  const { data, index, answers } = route.params;
  const question = data[index];

  const [selected, setSelected] = useState(
    question.type === "multiple-answer" ? [] : null
  );

  const handleSelect = (i) => {
    if (question.type === "multiple-answer") {
      if (selected.includes(i)) {
        setSelected(selected.filter((x) => x !== i));
      } else {
        setSelected([...selected, i]);
      }
    } else {
      setSelected(i);
    }
  };

  const handleNext = () => {
    const updatedAnswers = [...answers, selected];

    if (index + 1 < data.length) {
      navigation.push("Question", {
        data,
        index: index + 1,
        answers: updatedAnswers,
      });
    } else {
      navigation.navigate("Summary", {
        data,
        answers: updatedAnswers,
      });
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.prompt}>{question.prompt}</Text>

      <ButtonGroup
        testID="choices"
        buttons={question.choices}
        vertical
        onPress={handleSelect}
        selectedIndexes={
          question.type === "multiple-answer" ? selected : [selected]
        }
      />

      <Button title="Next" testID="next-question" onPress={handleNext} />
    </View>
  );
}

// SUMMARY COMPONENT
export function Summary({ route }) {
  const { data, answers } = route.params;

  let score = 0;

  return (
    <ScrollView style={styles.container}>
      {data.map((q, i) => {
        const userAnswer = answers[i];
        let correct = false;

        if (Array.isArray(q.correct)) {
          correct =
            JSON.stringify(q.correct.sort()) ===
            JSON.stringify((userAnswer || []).sort());
        } else {
          correct = q.correct === userAnswer;
        }

        if (correct) score++;

        return (
          <View key={i} style={styles.questionBlock}>
            <Text style={styles.prompt}>{q.prompt}</Text>

            {q.choices.map((choice, idx) => {
              const isCorrect = Array.isArray(q.correct)
                ? q.correct.includes(idx)
                : q.correct === idx;

              const isSelected = Array.isArray(userAnswer)
                ? userAnswer.includes(idx)
                : userAnswer === idx;

              let style = {};

              if (isSelected && !isCorrect) {
                style = styles.incorrect;
              }

              if (isCorrect) {
                style = styles.correct;
              }

              return (
                <Text key={idx} style={style}>
                  {choice}
                </Text>
              );
            })}

            <Text>{correct ? "Correct" : "Incorrect"}</Text>
          </View>
        );
      })}

      <Text testID="total" style={styles.total}>
        Score: {score} / {data.length}
      </Text>
    </ScrollView>
  );
}

// MAIN APP
export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Question">
          {(props) => (
            <Question
              {...props}
              route={{
                ...props.route,
                params: {
                  data: quizData,
                  index: 0,
                  answers: [],
                },
              }}
            />
          )}
        </Stack.Screen>
        <Stack.Screen name="Summary" component={Summary} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// STYLES
const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  prompt: {
    fontSize: 18,
    marginBottom: 10,
  },
  questionBlock: {
    marginBottom: 20,
  },
  correct: {
    fontWeight: "bold",
  },
  incorrect: {
    textDecorationLine: "line-through",
  },
  total: {
    fontSize: 22,
    fontWeight: "bold",
  },
});

/*
Correct Answers:
1. multiple-choice → choice 1 (index 0)
2. multiple-answer → choice 1 & choice 3 (indexes 0,2)
3. true-false → False (index 1)
*/