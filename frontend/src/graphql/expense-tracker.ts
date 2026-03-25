import { gql } from "@apollo/client";

export const GET_DASHBOARD = gql`
  query GetDashboard($userId: UUID!) {
    dashboard(userId: $userId) {
      userId
      totalSpent
      totalBudgeted
      rows {
        spent
        usagePercent
        alertTriggered
        overBudget
        budget {
          id
          category
          amount
          thresholdPercent
        }
      }
    }
  }
`;

export const GET_BUDGETS = gql`
  query GetBudgets($userId: UUID!) {
    budgets(userId: $userId) {
      id
      category
      amount
      thresholdPercent
      userId
      createdAt
      updatedAt
    }
  }
`;

export const GET_EXPENSES = gql`
  query GetExpenses($userId: UUID!) {
    expenses(userId: $userId) {
      id
      name
      category
      amount
      description
      userId
      budgetId
      createdAt
      updatedAt
    }
  }
`;

export const CREATE_BUDGET = gql`
  mutation CreateBudget($userId: UUID!, $input: BudgetCreateInput!) {
    createBudget(userId: $userId, input: $input) {
      id
      category
      amount
      thresholdPercent
      userId
      createdAt
      updatedAt
    }
  }
`;

export const UPDATE_BUDGET = gql`
  mutation UpdateBudget(
    $userId: UUID!
    $budgetId: UUID!
    $input: BudgetUpdateInput!
  ) {
    updateBudget(userId: $userId, budgetId: $budgetId, input: $input) {
      id
      category
      amount
      thresholdPercent
      userId
      createdAt
      updatedAt
    }
  }
`;

export const DELETE_BUDGET = gql`
  mutation DeleteBudget($userId: UUID!, $budgetId: UUID!) {
    deleteBudget(userId: $userId, budgetId: $budgetId)
  }
`;

export const CREATE_EXPENSE = gql`
  mutation CreateExpense($userId: UUID!, $input: ExpenseCreateInput!) {
    createExpense(userId: $userId, input: $input) {
      id
      name
      category
      amount
      description
      userId
      budgetId
      createdAt
      updatedAt
    }
  }
`;

export const UPDATE_EXPENSE = gql`
  mutation UpdateExpense(
    $userId: UUID!
    $expenseId: UUID!
    $input: ExpenseUpdateInput!
  ) {
    updateExpense(userId: $userId, expenseId: $expenseId, input: $input) {
      id
      name
      category
      amount
      description
      userId
      budgetId
      createdAt
      updatedAt
    }
  }
`;

export const DELETE_EXPENSE = gql`
  mutation DeleteExpense($userId: UUID!, $expenseId: UUID!) {
    deleteExpense(userId: $userId, expenseId: $expenseId)
  }
`;
