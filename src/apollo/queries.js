import { gql } from '@apollo/client';

export const GET_WORKOUT_DETAILS = gql`
  query GetWorkoutDetails($id: ID!) {
    workoutDetails(id: $id) {
      id
      title
      category
      duration
      caloriesBurned
      coachNote
      exercises {
        id
        name
        sets
        reps
      }
    }
  }
`;
