import { gql } from "@apollo/client";

export const GET_LATEST_MESSAGES = gql`
  query GetLatestMessages($limit: Int) {
    latestMessages(limit: $limit) {
      id
      content
      createdAt
    }
  }
`;

export const CREATE_MESSAGE = gql`
  mutation CreateMessage($input: CreateMessageInput!) {
    createMessage(input: $input) {
      id
      content
      createdAt
    }
  }
`;

export const GET_EXPENSES = gql`
  query GetExpenses($userId: UUID, $limit: Int) {
    expenses(userId: $userId, limit: $limit) {
      id
      userId
      amount
      description
      status
      decisionNote
      reviewedByManagerId
      reviewedAt
      createdAt
      updatedAt
    }
  }
`;

export const CREATE_EXPENSE = gql`
  mutation CreateExpense($input: CreateExpenseInput!) {
    createExpense(input: $input) {
      id
      userId
      amount
      description
      status
      decisionNote
      reviewedByManagerId
      reviewedAt
      createdAt
      updatedAt
    }
  }
`;

export const REVIEW_EXPENSE = gql`
  mutation ReviewExpense($input: ReviewExpenseInput!) {
    reviewExpense(input: $input) {
      id
      userId
      amount
      description
      status
      decisionNote
      reviewedByManagerId
      reviewedAt
      createdAt
      updatedAt
    }
  }
`;
