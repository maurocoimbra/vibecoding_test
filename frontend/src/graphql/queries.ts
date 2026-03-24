import { gql } from "@apollo/client";

// --- Messages (existing) ---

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

// --- Users ---

export const GET_USERS = gql`
  query GetUsers($limit: Int) {
    users(limit: $limit) {
      id
      name
      email
      createdAt
      updatedAt
    }
  }
`;

export const GET_USER = gql`
  query GetUser($userId: UUID!) {
    user(userId: $userId) {
      id
      name
      email
      createdAt
      updatedAt
    }
  }
`;

export const CREATE_USER = gql`
  mutation CreateUser($input: CreateUserInput!) {
    createUser(input: $input) {
      id
      name
      email
      createdAt
      updatedAt
    }
  }
`;

// --- Expenses ---

export const GET_LATEST_EXPENSES = gql`
  query GetLatestExpenses($userId: UUID, $category: String, $limit: Int) {
    latestExpenses(userId: $userId, category: $category, limit: $limit) {
      id
      name
      value
      category
      date
      userId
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
      value
      category
      date
      userId
      createdAt
      updatedAt
    }
  }
`;

// --- Budgets ---

export const GET_BUDGETS = gql`
  query GetBudgets($userId: UUID, $limit: Int) {
    budgets(userId: $userId, limit: $limit) {
      id
      category
      amount
      alertThreshold
      userId
      createdAt
      updatedAt
    }
  }
`;

export const CREATE_BUDGET = gql`
  mutation CreateBudget($input: CreateBudgetInput!) {
    createBudget(input: $input) {
      id
      category
      amount
      alertThreshold
      userId
      createdAt
      updatedAt
    }
  }
`;

// --- Budget Alerts ---

export const GET_BUDGET_ALERTS = gql`
  query GetBudgetAlerts($userId: UUID, $status: AlertStatusGQL, $limit: Int) {
    budgetAlerts(userId: $userId, status: $status, limit: $limit) {
      id
      budgetId
      status
      createdAt
      updatedAt
    }
  }
`;

export const DISMISS_ALERT = gql`
  mutation DismissAlert($alertId: UUID!) {
    dismissAlert(alertId: $alertId) {
      id
      budgetId
      status
      createdAt
      updatedAt
    }
  }
`;

// --- Dashboard ---

export const GET_DASHBOARD_SUMMARY = gql`
  query GetDashboardSummary($userId: UUID!) {
    dashboardSummary(userId: $userId) {
      totalSpend
      expenseCount
      budgetCount
      activeAlertsCount
      categoryBreakdown {
        category
        total
        budgetAmount
        percentage
      }
    }
  }
`;
