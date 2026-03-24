import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
const defaultOptions = {} as const;
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  DateTime: { input: any; output: any; }
  UUID: { input: any; output: any; }
};

export enum AlertStatusGql {
  Active = 'active',
  Dismissed = 'dismissed',
  Inactive = 'inactive'
}

export type Budget = {
  __typename?: 'Budget';
  alertThreshold: Scalars['Float']['output'];
  amount: Scalars['Float']['output'];
  category: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  id: Scalars['UUID']['output'];
  updatedAt: Scalars['DateTime']['output'];
  userId: Scalars['UUID']['output'];
};

export type BudgetAlert = {
  __typename?: 'BudgetAlert';
  budgetId: Scalars['UUID']['output'];
  createdAt: Scalars['DateTime']['output'];
  id: Scalars['UUID']['output'];
  status: AlertStatusGql;
  updatedAt: Scalars['DateTime']['output'];
};

export type CategorySpend = {
  __typename?: 'CategorySpend';
  budgetAmount?: Maybe<Scalars['Float']['output']>;
  category: Scalars['String']['output'];
  percentage: Scalars['Float']['output'];
  total: Scalars['Float']['output'];
};

export type CreateBudgetInput = {
  alertThreshold?: Scalars['Float']['input'];
  amount: Scalars['Float']['input'];
  category: Scalars['String']['input'];
  userId: Scalars['UUID']['input'];
};

export type CreateExpenseInput = {
  category: Scalars['String']['input'];
  date?: InputMaybe<Scalars['DateTime']['input']>;
  name: Scalars['String']['input'];
  userId: Scalars['UUID']['input'];
  value: Scalars['Float']['input'];
};

export type CreateMessageInput = {
  content: Scalars['String']['input'];
};

export type CreateUserInput = {
  email: Scalars['String']['input'];
  name: Scalars['String']['input'];
};

export type DashboardSummary = {
  __typename?: 'DashboardSummary';
  activeAlertsCount: Scalars['Int']['output'];
  budgetCount: Scalars['Int']['output'];
  categoryBreakdown: Array<CategorySpend>;
  expenseCount: Scalars['Int']['output'];
  totalSpend: Scalars['Float']['output'];
};

export type Expense = {
  __typename?: 'Expense';
  category: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  date: Scalars['DateTime']['output'];
  id: Scalars['UUID']['output'];
  name: Scalars['String']['output'];
  updatedAt: Scalars['DateTime']['output'];
  userId: Scalars['UUID']['output'];
  value: Scalars['Float']['output'];
};

export type Message = {
  __typename?: 'Message';
  content: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  id: Scalars['UUID']['output'];
};

export type Mutation = {
  __typename?: 'Mutation';
  createBudget: Budget;
  createExpense: Expense;
  createMessage: Message;
  createUser: User;
  dismissAlert: BudgetAlert;
};


export type MutationCreateBudgetArgs = {
  input: CreateBudgetInput;
};


export type MutationCreateExpenseArgs = {
  input: CreateExpenseInput;
};


export type MutationCreateMessageArgs = {
  input: CreateMessageInput;
};


export type MutationCreateUserArgs = {
  input: CreateUserInput;
};


export type MutationDismissAlertArgs = {
  alertId: Scalars['UUID']['input'];
};

export type Query = {
  __typename?: 'Query';
  budgetAlerts: Array<BudgetAlert>;
  budgets: Array<Budget>;
  dashboardSummary: DashboardSummary;
  latestExpenses: Array<Expense>;
  latestMessages: Array<Message>;
  user?: Maybe<User>;
  users: Array<User>;
};


export type QueryBudgetAlertsArgs = {
  limit?: Scalars['Int']['input'];
  status?: InputMaybe<AlertStatusGql>;
  userId?: InputMaybe<Scalars['UUID']['input']>;
};


export type QueryBudgetsArgs = {
  limit?: Scalars['Int']['input'];
  userId?: InputMaybe<Scalars['UUID']['input']>;
};


export type QueryDashboardSummaryArgs = {
  userId: Scalars['UUID']['input'];
};


export type QueryLatestExpensesArgs = {
  category?: InputMaybe<Scalars['String']['input']>;
  limit?: Scalars['Int']['input'];
  userId?: InputMaybe<Scalars['UUID']['input']>;
};


export type QueryLatestMessagesArgs = {
  limit?: Scalars['Int']['input'];
};


export type QueryUserArgs = {
  userId: Scalars['UUID']['input'];
};


export type QueryUsersArgs = {
  limit?: Scalars['Int']['input'];
};

export type User = {
  __typename?: 'User';
  createdAt: Scalars['DateTime']['output'];
  email: Scalars['String']['output'];
  id: Scalars['UUID']['output'];
  name: Scalars['String']['output'];
  updatedAt: Scalars['DateTime']['output'];
};

export type GetLatestMessagesQueryVariables = Exact<{
  limit?: InputMaybe<Scalars['Int']['input']>;
}>;


export type GetLatestMessagesQuery = { __typename?: 'Query', latestMessages: Array<{ __typename?: 'Message', id: any, content: string, createdAt: any }> };

export type CreateMessageMutationVariables = Exact<{
  input: CreateMessageInput;
}>;


export type CreateMessageMutation = { __typename?: 'Mutation', createMessage: { __typename?: 'Message', id: any, content: string, createdAt: any } };

export type GetUsersQueryVariables = Exact<{
  limit?: InputMaybe<Scalars['Int']['input']>;
}>;


export type GetUsersQuery = { __typename?: 'Query', users: Array<{ __typename?: 'User', id: any, name: string, email: string, createdAt: any, updatedAt: any }> };

export type GetUserQueryVariables = Exact<{
  userId: Scalars['UUID']['input'];
}>;


export type GetUserQuery = { __typename?: 'Query', user?: { __typename?: 'User', id: any, name: string, email: string, createdAt: any, updatedAt: any } | null };

export type CreateUserMutationVariables = Exact<{
  input: CreateUserInput;
}>;


export type CreateUserMutation = { __typename?: 'Mutation', createUser: { __typename?: 'User', id: any, name: string, email: string, createdAt: any, updatedAt: any } };

export type GetLatestExpensesQueryVariables = Exact<{
  userId?: InputMaybe<Scalars['UUID']['input']>;
  category?: InputMaybe<Scalars['String']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
}>;


export type GetLatestExpensesQuery = { __typename?: 'Query', latestExpenses: Array<{ __typename?: 'Expense', id: any, name: string, value: number, category: string, date: any, userId: any, createdAt: any, updatedAt: any }> };

export type CreateExpenseMutationVariables = Exact<{
  input: CreateExpenseInput;
}>;


export type CreateExpenseMutation = { __typename?: 'Mutation', createExpense: { __typename?: 'Expense', id: any, name: string, value: number, category: string, date: any, userId: any, createdAt: any, updatedAt: any } };

export type GetBudgetsQueryVariables = Exact<{
  userId?: InputMaybe<Scalars['UUID']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
}>;


export type GetBudgetsQuery = { __typename?: 'Query', budgets: Array<{ __typename?: 'Budget', id: any, category: string, amount: number, alertThreshold: number, userId: any, createdAt: any, updatedAt: any }> };

export type CreateBudgetMutationVariables = Exact<{
  input: CreateBudgetInput;
}>;


export type CreateBudgetMutation = { __typename?: 'Mutation', createBudget: { __typename?: 'Budget', id: any, category: string, amount: number, alertThreshold: number, userId: any, createdAt: any, updatedAt: any } };

export type GetBudgetAlertsQueryVariables = Exact<{
  userId?: InputMaybe<Scalars['UUID']['input']>;
  status?: InputMaybe<AlertStatusGql>;
  limit?: InputMaybe<Scalars['Int']['input']>;
}>;


export type GetBudgetAlertsQuery = { __typename?: 'Query', budgetAlerts: Array<{ __typename?: 'BudgetAlert', id: any, budgetId: any, status: AlertStatusGql, createdAt: any, updatedAt: any }> };

export type DismissAlertMutationVariables = Exact<{
  alertId: Scalars['UUID']['input'];
}>;


export type DismissAlertMutation = { __typename?: 'Mutation', dismissAlert: { __typename?: 'BudgetAlert', id: any, budgetId: any, status: AlertStatusGql, createdAt: any, updatedAt: any } };

export type GetDashboardSummaryQueryVariables = Exact<{
  userId: Scalars['UUID']['input'];
}>;


export type GetDashboardSummaryQuery = { __typename?: 'Query', dashboardSummary: { __typename?: 'DashboardSummary', totalSpend: number, expenseCount: number, budgetCount: number, activeAlertsCount: number, categoryBreakdown: Array<{ __typename?: 'CategorySpend', category: string, total: number, budgetAmount?: number | null, percentage: number }> } };


export const GetLatestMessagesDocument = gql`
    query GetLatestMessages($limit: Int) {
  latestMessages(limit: $limit) {
    id
    content
    createdAt
  }
}
    `;

/**
 * __useGetLatestMessagesQuery__
 *
 * To run a query within a React component, call `useGetLatestMessagesQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetLatestMessagesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetLatestMessagesQuery({
 *   variables: {
 *      limit: // value for 'limit'
 *   },
 * });
 */
export function useGetLatestMessagesQuery(baseOptions?: Apollo.QueryHookOptions<GetLatestMessagesQuery, GetLatestMessagesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetLatestMessagesQuery, GetLatestMessagesQueryVariables>(GetLatestMessagesDocument, options);
      }
export function useGetLatestMessagesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetLatestMessagesQuery, GetLatestMessagesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetLatestMessagesQuery, GetLatestMessagesQueryVariables>(GetLatestMessagesDocument, options);
        }
// @ts-ignore
export function useGetLatestMessagesSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetLatestMessagesQuery, GetLatestMessagesQueryVariables>): Apollo.UseSuspenseQueryResult<GetLatestMessagesQuery, GetLatestMessagesQueryVariables>;
export function useGetLatestMessagesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetLatestMessagesQuery, GetLatestMessagesQueryVariables>): Apollo.UseSuspenseQueryResult<GetLatestMessagesQuery | undefined, GetLatestMessagesQueryVariables>;
export function useGetLatestMessagesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetLatestMessagesQuery, GetLatestMessagesQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetLatestMessagesQuery, GetLatestMessagesQueryVariables>(GetLatestMessagesDocument, options);
        }
export type GetLatestMessagesQueryHookResult = ReturnType<typeof useGetLatestMessagesQuery>;
export type GetLatestMessagesLazyQueryHookResult = ReturnType<typeof useGetLatestMessagesLazyQuery>;
export type GetLatestMessagesSuspenseQueryHookResult = ReturnType<typeof useGetLatestMessagesSuspenseQuery>;
export type GetLatestMessagesQueryResult = Apollo.QueryResult<GetLatestMessagesQuery, GetLatestMessagesQueryVariables>;
export const CreateMessageDocument = gql`
    mutation CreateMessage($input: CreateMessageInput!) {
  createMessage(input: $input) {
    id
    content
    createdAt
  }
}
    `;
export type CreateMessageMutationFn = Apollo.MutationFunction<CreateMessageMutation, CreateMessageMutationVariables>;

/**
 * __useCreateMessageMutation__
 *
 * To run a mutation, you first call `useCreateMessageMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateMessageMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createMessageMutation, { data, loading, error }] = useCreateMessageMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateMessageMutation(baseOptions?: Apollo.MutationHookOptions<CreateMessageMutation, CreateMessageMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<CreateMessageMutation, CreateMessageMutationVariables>(CreateMessageDocument, options);
      }
export type CreateMessageMutationHookResult = ReturnType<typeof useCreateMessageMutation>;
export type CreateMessageMutationResult = Apollo.MutationResult<CreateMessageMutation>;
export type CreateMessageMutationOptions = Apollo.BaseMutationOptions<CreateMessageMutation, CreateMessageMutationVariables>;
export const GetUsersDocument = gql`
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

/**
 * __useGetUsersQuery__
 *
 * To run a query within a React component, call `useGetUsersQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetUsersQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetUsersQuery({
 *   variables: {
 *      limit: // value for 'limit'
 *   },
 * });
 */
export function useGetUsersQuery(baseOptions?: Apollo.QueryHookOptions<GetUsersQuery, GetUsersQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetUsersQuery, GetUsersQueryVariables>(GetUsersDocument, options);
      }
export function useGetUsersLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetUsersQuery, GetUsersQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetUsersQuery, GetUsersQueryVariables>(GetUsersDocument, options);
        }
// @ts-ignore
export function useGetUsersSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetUsersQuery, GetUsersQueryVariables>): Apollo.UseSuspenseQueryResult<GetUsersQuery, GetUsersQueryVariables>;
export function useGetUsersSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetUsersQuery, GetUsersQueryVariables>): Apollo.UseSuspenseQueryResult<GetUsersQuery | undefined, GetUsersQueryVariables>;
export function useGetUsersSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetUsersQuery, GetUsersQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetUsersQuery, GetUsersQueryVariables>(GetUsersDocument, options);
        }
export type GetUsersQueryHookResult = ReturnType<typeof useGetUsersQuery>;
export type GetUsersLazyQueryHookResult = ReturnType<typeof useGetUsersLazyQuery>;
export type GetUsersSuspenseQueryHookResult = ReturnType<typeof useGetUsersSuspenseQuery>;
export type GetUsersQueryResult = Apollo.QueryResult<GetUsersQuery, GetUsersQueryVariables>;
export const GetUserDocument = gql`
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

/**
 * __useGetUserQuery__
 *
 * To run a query within a React component, call `useGetUserQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetUserQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetUserQuery({
 *   variables: {
 *      userId: // value for 'userId'
 *   },
 * });
 */
export function useGetUserQuery(baseOptions: Apollo.QueryHookOptions<GetUserQuery, GetUserQueryVariables> & ({ variables: GetUserQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetUserQuery, GetUserQueryVariables>(GetUserDocument, options);
      }
export function useGetUserLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetUserQuery, GetUserQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetUserQuery, GetUserQueryVariables>(GetUserDocument, options);
        }
// @ts-ignore
export function useGetUserSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetUserQuery, GetUserQueryVariables>): Apollo.UseSuspenseQueryResult<GetUserQuery, GetUserQueryVariables>;
export function useGetUserSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetUserQuery, GetUserQueryVariables>): Apollo.UseSuspenseQueryResult<GetUserQuery | undefined, GetUserQueryVariables>;
export function useGetUserSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetUserQuery, GetUserQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetUserQuery, GetUserQueryVariables>(GetUserDocument, options);
        }
export type GetUserQueryHookResult = ReturnType<typeof useGetUserQuery>;
export type GetUserLazyQueryHookResult = ReturnType<typeof useGetUserLazyQuery>;
export type GetUserSuspenseQueryHookResult = ReturnType<typeof useGetUserSuspenseQuery>;
export type GetUserQueryResult = Apollo.QueryResult<GetUserQuery, GetUserQueryVariables>;
export const CreateUserDocument = gql`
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
export type CreateUserMutationFn = Apollo.MutationFunction<CreateUserMutation, CreateUserMutationVariables>;

/**
 * __useCreateUserMutation__
 *
 * To run a mutation, you first call `useCreateUserMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateUserMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createUserMutation, { data, loading, error }] = useCreateUserMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateUserMutation(baseOptions?: Apollo.MutationHookOptions<CreateUserMutation, CreateUserMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<CreateUserMutation, CreateUserMutationVariables>(CreateUserDocument, options);
      }
export type CreateUserMutationHookResult = ReturnType<typeof useCreateUserMutation>;
export type CreateUserMutationResult = Apollo.MutationResult<CreateUserMutation>;
export type CreateUserMutationOptions = Apollo.BaseMutationOptions<CreateUserMutation, CreateUserMutationVariables>;
export const GetLatestExpensesDocument = gql`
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

/**
 * __useGetLatestExpensesQuery__
 *
 * To run a query within a React component, call `useGetLatestExpensesQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetLatestExpensesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetLatestExpensesQuery({
 *   variables: {
 *      userId: // value for 'userId'
 *      category: // value for 'category'
 *      limit: // value for 'limit'
 *   },
 * });
 */
export function useGetLatestExpensesQuery(baseOptions?: Apollo.QueryHookOptions<GetLatestExpensesQuery, GetLatestExpensesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetLatestExpensesQuery, GetLatestExpensesQueryVariables>(GetLatestExpensesDocument, options);
      }
export function useGetLatestExpensesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetLatestExpensesQuery, GetLatestExpensesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetLatestExpensesQuery, GetLatestExpensesQueryVariables>(GetLatestExpensesDocument, options);
        }
// @ts-ignore
export function useGetLatestExpensesSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetLatestExpensesQuery, GetLatestExpensesQueryVariables>): Apollo.UseSuspenseQueryResult<GetLatestExpensesQuery, GetLatestExpensesQueryVariables>;
export function useGetLatestExpensesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetLatestExpensesQuery, GetLatestExpensesQueryVariables>): Apollo.UseSuspenseQueryResult<GetLatestExpensesQuery | undefined, GetLatestExpensesQueryVariables>;
export function useGetLatestExpensesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetLatestExpensesQuery, GetLatestExpensesQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetLatestExpensesQuery, GetLatestExpensesQueryVariables>(GetLatestExpensesDocument, options);
        }
export type GetLatestExpensesQueryHookResult = ReturnType<typeof useGetLatestExpensesQuery>;
export type GetLatestExpensesLazyQueryHookResult = ReturnType<typeof useGetLatestExpensesLazyQuery>;
export type GetLatestExpensesSuspenseQueryHookResult = ReturnType<typeof useGetLatestExpensesSuspenseQuery>;
export type GetLatestExpensesQueryResult = Apollo.QueryResult<GetLatestExpensesQuery, GetLatestExpensesQueryVariables>;
export const CreateExpenseDocument = gql`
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
export type CreateExpenseMutationFn = Apollo.MutationFunction<CreateExpenseMutation, CreateExpenseMutationVariables>;

/**
 * __useCreateExpenseMutation__
 *
 * To run a mutation, you first call `useCreateExpenseMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateExpenseMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createExpenseMutation, { data, loading, error }] = useCreateExpenseMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateExpenseMutation(baseOptions?: Apollo.MutationHookOptions<CreateExpenseMutation, CreateExpenseMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<CreateExpenseMutation, CreateExpenseMutationVariables>(CreateExpenseDocument, options);
      }
export type CreateExpenseMutationHookResult = ReturnType<typeof useCreateExpenseMutation>;
export type CreateExpenseMutationResult = Apollo.MutationResult<CreateExpenseMutation>;
export type CreateExpenseMutationOptions = Apollo.BaseMutationOptions<CreateExpenseMutation, CreateExpenseMutationVariables>;
export const GetBudgetsDocument = gql`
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

/**
 * __useGetBudgetsQuery__
 *
 * To run a query within a React component, call `useGetBudgetsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetBudgetsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetBudgetsQuery({
 *   variables: {
 *      userId: // value for 'userId'
 *      limit: // value for 'limit'
 *   },
 * });
 */
export function useGetBudgetsQuery(baseOptions?: Apollo.QueryHookOptions<GetBudgetsQuery, GetBudgetsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetBudgetsQuery, GetBudgetsQueryVariables>(GetBudgetsDocument, options);
      }
export function useGetBudgetsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetBudgetsQuery, GetBudgetsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetBudgetsQuery, GetBudgetsQueryVariables>(GetBudgetsDocument, options);
        }
// @ts-ignore
export function useGetBudgetsSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetBudgetsQuery, GetBudgetsQueryVariables>): Apollo.UseSuspenseQueryResult<GetBudgetsQuery, GetBudgetsQueryVariables>;
export function useGetBudgetsSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetBudgetsQuery, GetBudgetsQueryVariables>): Apollo.UseSuspenseQueryResult<GetBudgetsQuery | undefined, GetBudgetsQueryVariables>;
export function useGetBudgetsSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetBudgetsQuery, GetBudgetsQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetBudgetsQuery, GetBudgetsQueryVariables>(GetBudgetsDocument, options);
        }
export type GetBudgetsQueryHookResult = ReturnType<typeof useGetBudgetsQuery>;
export type GetBudgetsLazyQueryHookResult = ReturnType<typeof useGetBudgetsLazyQuery>;
export type GetBudgetsSuspenseQueryHookResult = ReturnType<typeof useGetBudgetsSuspenseQuery>;
export type GetBudgetsQueryResult = Apollo.QueryResult<GetBudgetsQuery, GetBudgetsQueryVariables>;
export const CreateBudgetDocument = gql`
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
export type CreateBudgetMutationFn = Apollo.MutationFunction<CreateBudgetMutation, CreateBudgetMutationVariables>;

/**
 * __useCreateBudgetMutation__
 *
 * To run a mutation, you first call `useCreateBudgetMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateBudgetMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createBudgetMutation, { data, loading, error }] = useCreateBudgetMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateBudgetMutation(baseOptions?: Apollo.MutationHookOptions<CreateBudgetMutation, CreateBudgetMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<CreateBudgetMutation, CreateBudgetMutationVariables>(CreateBudgetDocument, options);
      }
export type CreateBudgetMutationHookResult = ReturnType<typeof useCreateBudgetMutation>;
export type CreateBudgetMutationResult = Apollo.MutationResult<CreateBudgetMutation>;
export type CreateBudgetMutationOptions = Apollo.BaseMutationOptions<CreateBudgetMutation, CreateBudgetMutationVariables>;
export const GetBudgetAlertsDocument = gql`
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

/**
 * __useGetBudgetAlertsQuery__
 *
 * To run a query within a React component, call `useGetBudgetAlertsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetBudgetAlertsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetBudgetAlertsQuery({
 *   variables: {
 *      userId: // value for 'userId'
 *      status: // value for 'status'
 *      limit: // value for 'limit'
 *   },
 * });
 */
export function useGetBudgetAlertsQuery(baseOptions?: Apollo.QueryHookOptions<GetBudgetAlertsQuery, GetBudgetAlertsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetBudgetAlertsQuery, GetBudgetAlertsQueryVariables>(GetBudgetAlertsDocument, options);
      }
export function useGetBudgetAlertsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetBudgetAlertsQuery, GetBudgetAlertsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetBudgetAlertsQuery, GetBudgetAlertsQueryVariables>(GetBudgetAlertsDocument, options);
        }
// @ts-ignore
export function useGetBudgetAlertsSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetBudgetAlertsQuery, GetBudgetAlertsQueryVariables>): Apollo.UseSuspenseQueryResult<GetBudgetAlertsQuery, GetBudgetAlertsQueryVariables>;
export function useGetBudgetAlertsSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetBudgetAlertsQuery, GetBudgetAlertsQueryVariables>): Apollo.UseSuspenseQueryResult<GetBudgetAlertsQuery | undefined, GetBudgetAlertsQueryVariables>;
export function useGetBudgetAlertsSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetBudgetAlertsQuery, GetBudgetAlertsQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetBudgetAlertsQuery, GetBudgetAlertsQueryVariables>(GetBudgetAlertsDocument, options);
        }
export type GetBudgetAlertsQueryHookResult = ReturnType<typeof useGetBudgetAlertsQuery>;
export type GetBudgetAlertsLazyQueryHookResult = ReturnType<typeof useGetBudgetAlertsLazyQuery>;
export type GetBudgetAlertsSuspenseQueryHookResult = ReturnType<typeof useGetBudgetAlertsSuspenseQuery>;
export type GetBudgetAlertsQueryResult = Apollo.QueryResult<GetBudgetAlertsQuery, GetBudgetAlertsQueryVariables>;
export const DismissAlertDocument = gql`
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
export type DismissAlertMutationFn = Apollo.MutationFunction<DismissAlertMutation, DismissAlertMutationVariables>;

/**
 * __useDismissAlertMutation__
 *
 * To run a mutation, you first call `useDismissAlertMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDismissAlertMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [dismissAlertMutation, { data, loading, error }] = useDismissAlertMutation({
 *   variables: {
 *      alertId: // value for 'alertId'
 *   },
 * });
 */
export function useDismissAlertMutation(baseOptions?: Apollo.MutationHookOptions<DismissAlertMutation, DismissAlertMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<DismissAlertMutation, DismissAlertMutationVariables>(DismissAlertDocument, options);
      }
export type DismissAlertMutationHookResult = ReturnType<typeof useDismissAlertMutation>;
export type DismissAlertMutationResult = Apollo.MutationResult<DismissAlertMutation>;
export type DismissAlertMutationOptions = Apollo.BaseMutationOptions<DismissAlertMutation, DismissAlertMutationVariables>;
export const GetDashboardSummaryDocument = gql`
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

/**
 * __useGetDashboardSummaryQuery__
 *
 * To run a query within a React component, call `useGetDashboardSummaryQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetDashboardSummaryQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetDashboardSummaryQuery({
 *   variables: {
 *      userId: // value for 'userId'
 *   },
 * });
 */
export function useGetDashboardSummaryQuery(baseOptions: Apollo.QueryHookOptions<GetDashboardSummaryQuery, GetDashboardSummaryQueryVariables> & ({ variables: GetDashboardSummaryQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetDashboardSummaryQuery, GetDashboardSummaryQueryVariables>(GetDashboardSummaryDocument, options);
      }
export function useGetDashboardSummaryLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetDashboardSummaryQuery, GetDashboardSummaryQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetDashboardSummaryQuery, GetDashboardSummaryQueryVariables>(GetDashboardSummaryDocument, options);
        }
// @ts-ignore
export function useGetDashboardSummarySuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetDashboardSummaryQuery, GetDashboardSummaryQueryVariables>): Apollo.UseSuspenseQueryResult<GetDashboardSummaryQuery, GetDashboardSummaryQueryVariables>;
export function useGetDashboardSummarySuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetDashboardSummaryQuery, GetDashboardSummaryQueryVariables>): Apollo.UseSuspenseQueryResult<GetDashboardSummaryQuery | undefined, GetDashboardSummaryQueryVariables>;
export function useGetDashboardSummarySuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetDashboardSummaryQuery, GetDashboardSummaryQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetDashboardSummaryQuery, GetDashboardSummaryQueryVariables>(GetDashboardSummaryDocument, options);
        }
export type GetDashboardSummaryQueryHookResult = ReturnType<typeof useGetDashboardSummaryQuery>;
export type GetDashboardSummaryLazyQueryHookResult = ReturnType<typeof useGetDashboardSummaryLazyQuery>;
export type GetDashboardSummarySuspenseQueryHookResult = ReturnType<typeof useGetDashboardSummarySuspenseQuery>;
export type GetDashboardSummaryQueryResult = Apollo.QueryResult<GetDashboardSummaryQuery, GetDashboardSummaryQueryVariables>;