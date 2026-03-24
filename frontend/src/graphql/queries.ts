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

export const GET_TEAMS = gql`
  query GetTeams {
    teams {
      id
      name
      createdAt
      updatedAt
    }
  }
`;

export const GET_USERS = gql`
  query GetUsers {
    users {
      id
      name
      email
      teamId
      createdAt
      updatedAt
    }
  }
`;

export const GET_MANAGERS = gql`
  query GetManagers {
    managers {
      id
      name
      email
      teamId
      createdAt
      updatedAt
    }
  }
`;

export const GET_EXPENSES_FOR_USER = gql`
  query GetExpensesForUser($userId: UUID!) {
    expensesForUser(userId: $userId) {
      id
      name
      amount
      description
      status
      userId
      managerId
      managerNotes
      createdAt
      updatedAt
    }
  }
`;

export const GET_EXPENSES_FOR_MANAGER = gql`
  query GetExpensesForManager($managerId: UUID!) {
    expensesForManager(managerId: $managerId) {
      id
      name
      amount
      description
      status
      userId
      managerId
      managerNotes
      createdAt
      updatedAt
    }
  }
`;

export const CREATE_EXPENSE = gql`
  mutation CreateExpense($input: CreateExpenseInput!) {
    createExpense(input: $input) {
      id
      name
      amount
      description
      status
      userId
      managerId
      managerNotes
      createdAt
      updatedAt
    }
  }
`;

export const DECIDE_EXPENSE = gql`
  mutation DecideExpense($expenseId: UUID!, $input: DecideExpenseInput!) {
    decideExpense(expenseId: $expenseId, input: $input) {
      id
      name
      amount
      description
      status
      userId
      managerId
      managerNotes
      createdAt
      updatedAt
    }
  }
`;
