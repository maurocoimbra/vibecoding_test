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

export type CreateExpenseInput = {
  amount: Scalars['Float']['input'];
  description?: Scalars['String']['input'];
  name: Scalars['String']['input'];
  userId: Scalars['UUID']['input'];
};

export type CreateMessageInput = {
  content: Scalars['String']['input'];
};

export type DecideExpenseInput = {
  managerId: Scalars['UUID']['input'];
  managerNotes?: InputMaybe<Scalars['String']['input']>;
  status: ExpenseDecisionStatusGql;
};

export type Expense = {
  __typename?: 'Expense';
  amount: Scalars['Float']['output'];
  createdAt: Scalars['DateTime']['output'];
  description: Scalars['String']['output'];
  id: Scalars['UUID']['output'];
  managerId?: Maybe<Scalars['UUID']['output']>;
  managerNotes?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  status: ExpenseStatus;
  updatedAt: Scalars['DateTime']['output'];
  userId: Scalars['UUID']['output'];
};

export enum ExpenseDecisionStatusGql {
  Accepted = 'accepted',
  Rejected = 'rejected'
}

export enum ExpenseStatus {
  Accepted = 'accepted',
  Pending = 'pending',
  Rejected = 'rejected'
}

export type Manager = {
  __typename?: 'Manager';
  createdAt: Scalars['DateTime']['output'];
  email: Scalars['String']['output'];
  id: Scalars['UUID']['output'];
  name: Scalars['String']['output'];
  teamId: Scalars['UUID']['output'];
  updatedAt: Scalars['DateTime']['output'];
};

export type Message = {
  __typename?: 'Message';
  content: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  id: Scalars['UUID']['output'];
};

export type Mutation = {
  __typename?: 'Mutation';
  createExpense: Expense;
  createMessage: Message;
  decideExpense: Expense;
};


export type MutationCreateExpenseArgs = {
  input: CreateExpenseInput;
};


export type MutationCreateMessageArgs = {
  input: CreateMessageInput;
};


export type MutationDecideExpenseArgs = {
  expenseId: Scalars['UUID']['input'];
  input: DecideExpenseInput;
};

export type Query = {
  __typename?: 'Query';
  expensesForManager: Array<Expense>;
  expensesForUser: Array<Expense>;
  latestMessages: Array<Message>;
  managers: Array<Manager>;
  teams: Array<Team>;
  users: Array<User>;
};


export type QueryExpensesForManagerArgs = {
  managerId: Scalars['UUID']['input'];
};


export type QueryExpensesForUserArgs = {
  userId: Scalars['UUID']['input'];
};


export type QueryLatestMessagesArgs = {
  limit?: Scalars['Int']['input'];
};

export type Team = {
  __typename?: 'Team';
  createdAt: Scalars['DateTime']['output'];
  id: Scalars['UUID']['output'];
  name: Scalars['String']['output'];
  updatedAt: Scalars['DateTime']['output'];
};

export type User = {
  __typename?: 'User';
  createdAt: Scalars['DateTime']['output'];
  email: Scalars['String']['output'];
  id: Scalars['UUID']['output'];
  name: Scalars['String']['output'];
  teamId: Scalars['UUID']['output'];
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

export type GetTeamsQueryVariables = Exact<{ [key: string]: never; }>;


export type GetTeamsQuery = { __typename?: 'Query', teams: Array<{ __typename?: 'Team', id: any, name: string, createdAt: any, updatedAt: any }> };

export type GetUsersQueryVariables = Exact<{ [key: string]: never; }>;


export type GetUsersQuery = { __typename?: 'Query', users: Array<{ __typename?: 'User', id: any, name: string, email: string, teamId: any, createdAt: any, updatedAt: any }> };

export type GetManagersQueryVariables = Exact<{ [key: string]: never; }>;


export type GetManagersQuery = { __typename?: 'Query', managers: Array<{ __typename?: 'Manager', id: any, name: string, email: string, teamId: any, createdAt: any, updatedAt: any }> };

export type GetExpensesForUserQueryVariables = Exact<{
  userId: Scalars['UUID']['input'];
}>;


export type GetExpensesForUserQuery = { __typename?: 'Query', expensesForUser: Array<{ __typename?: 'Expense', id: any, name: string, amount: number, description: string, status: ExpenseStatus, userId: any, managerId?: any | null, managerNotes?: string | null, createdAt: any, updatedAt: any }> };

export type GetExpensesForManagerQueryVariables = Exact<{
  managerId: Scalars['UUID']['input'];
}>;


export type GetExpensesForManagerQuery = { __typename?: 'Query', expensesForManager: Array<{ __typename?: 'Expense', id: any, name: string, amount: number, description: string, status: ExpenseStatus, userId: any, managerId?: any | null, managerNotes?: string | null, createdAt: any, updatedAt: any }> };

export type CreateExpenseMutationVariables = Exact<{
  input: CreateExpenseInput;
}>;


export type CreateExpenseMutation = { __typename?: 'Mutation', createExpense: { __typename?: 'Expense', id: any, name: string, amount: number, description: string, status: ExpenseStatus, userId: any, managerId?: any | null, managerNotes?: string | null, createdAt: any, updatedAt: any } };

export type DecideExpenseMutationVariables = Exact<{
  expenseId: Scalars['UUID']['input'];
  input: DecideExpenseInput;
}>;


export type DecideExpenseMutation = { __typename?: 'Mutation', decideExpense: { __typename?: 'Expense', id: any, name: string, amount: number, description: string, status: ExpenseStatus, userId: any, managerId?: any | null, managerNotes?: string | null, createdAt: any, updatedAt: any } };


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
export const GetTeamsDocument = gql`
    query GetTeams {
  teams {
    id
    name
    createdAt
    updatedAt
  }
}
    `;

/**
 * __useGetTeamsQuery__
 *
 * To run a query within a React component, call `useGetTeamsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetTeamsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetTeamsQuery({
 *   variables: {
 *   },
 * });
 */
export function useGetTeamsQuery(baseOptions?: Apollo.QueryHookOptions<GetTeamsQuery, GetTeamsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetTeamsQuery, GetTeamsQueryVariables>(GetTeamsDocument, options);
      }
export function useGetTeamsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetTeamsQuery, GetTeamsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetTeamsQuery, GetTeamsQueryVariables>(GetTeamsDocument, options);
        }
// @ts-ignore
export function useGetTeamsSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetTeamsQuery, GetTeamsQueryVariables>): Apollo.UseSuspenseQueryResult<GetTeamsQuery, GetTeamsQueryVariables>;
export function useGetTeamsSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetTeamsQuery, GetTeamsQueryVariables>): Apollo.UseSuspenseQueryResult<GetTeamsQuery | undefined, GetTeamsQueryVariables>;
export function useGetTeamsSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetTeamsQuery, GetTeamsQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetTeamsQuery, GetTeamsQueryVariables>(GetTeamsDocument, options);
        }
export type GetTeamsQueryHookResult = ReturnType<typeof useGetTeamsQuery>;
export type GetTeamsLazyQueryHookResult = ReturnType<typeof useGetTeamsLazyQuery>;
export type GetTeamsSuspenseQueryHookResult = ReturnType<typeof useGetTeamsSuspenseQuery>;
export type GetTeamsQueryResult = Apollo.QueryResult<GetTeamsQuery, GetTeamsQueryVariables>;
export const GetUsersDocument = gql`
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
export const GetManagersDocument = gql`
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

/**
 * __useGetManagersQuery__
 *
 * To run a query within a React component, call `useGetManagersQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetManagersQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetManagersQuery({
 *   variables: {
 *   },
 * });
 */
export function useGetManagersQuery(baseOptions?: Apollo.QueryHookOptions<GetManagersQuery, GetManagersQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetManagersQuery, GetManagersQueryVariables>(GetManagersDocument, options);
      }
export function useGetManagersLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetManagersQuery, GetManagersQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetManagersQuery, GetManagersQueryVariables>(GetManagersDocument, options);
        }
// @ts-ignore
export function useGetManagersSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetManagersQuery, GetManagersQueryVariables>): Apollo.UseSuspenseQueryResult<GetManagersQuery, GetManagersQueryVariables>;
export function useGetManagersSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetManagersQuery, GetManagersQueryVariables>): Apollo.UseSuspenseQueryResult<GetManagersQuery | undefined, GetManagersQueryVariables>;
export function useGetManagersSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetManagersQuery, GetManagersQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetManagersQuery, GetManagersQueryVariables>(GetManagersDocument, options);
        }
export type GetManagersQueryHookResult = ReturnType<typeof useGetManagersQuery>;
export type GetManagersLazyQueryHookResult = ReturnType<typeof useGetManagersLazyQuery>;
export type GetManagersSuspenseQueryHookResult = ReturnType<typeof useGetManagersSuspenseQuery>;
export type GetManagersQueryResult = Apollo.QueryResult<GetManagersQuery, GetManagersQueryVariables>;
export const GetExpensesForUserDocument = gql`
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

/**
 * __useGetExpensesForUserQuery__
 *
 * To run a query within a React component, call `useGetExpensesForUserQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetExpensesForUserQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetExpensesForUserQuery({
 *   variables: {
 *      userId: // value for 'userId'
 *   },
 * });
 */
export function useGetExpensesForUserQuery(baseOptions: Apollo.QueryHookOptions<GetExpensesForUserQuery, GetExpensesForUserQueryVariables> & ({ variables: GetExpensesForUserQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetExpensesForUserQuery, GetExpensesForUserQueryVariables>(GetExpensesForUserDocument, options);
      }
export function useGetExpensesForUserLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetExpensesForUserQuery, GetExpensesForUserQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetExpensesForUserQuery, GetExpensesForUserQueryVariables>(GetExpensesForUserDocument, options);
        }
// @ts-ignore
export function useGetExpensesForUserSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetExpensesForUserQuery, GetExpensesForUserQueryVariables>): Apollo.UseSuspenseQueryResult<GetExpensesForUserQuery, GetExpensesForUserQueryVariables>;
export function useGetExpensesForUserSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetExpensesForUserQuery, GetExpensesForUserQueryVariables>): Apollo.UseSuspenseQueryResult<GetExpensesForUserQuery | undefined, GetExpensesForUserQueryVariables>;
export function useGetExpensesForUserSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetExpensesForUserQuery, GetExpensesForUserQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetExpensesForUserQuery, GetExpensesForUserQueryVariables>(GetExpensesForUserDocument, options);
        }
export type GetExpensesForUserQueryHookResult = ReturnType<typeof useGetExpensesForUserQuery>;
export type GetExpensesForUserLazyQueryHookResult = ReturnType<typeof useGetExpensesForUserLazyQuery>;
export type GetExpensesForUserSuspenseQueryHookResult = ReturnType<typeof useGetExpensesForUserSuspenseQuery>;
export type GetExpensesForUserQueryResult = Apollo.QueryResult<GetExpensesForUserQuery, GetExpensesForUserQueryVariables>;
export const GetExpensesForManagerDocument = gql`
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

/**
 * __useGetExpensesForManagerQuery__
 *
 * To run a query within a React component, call `useGetExpensesForManagerQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetExpensesForManagerQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetExpensesForManagerQuery({
 *   variables: {
 *      managerId: // value for 'managerId'
 *   },
 * });
 */
export function useGetExpensesForManagerQuery(baseOptions: Apollo.QueryHookOptions<GetExpensesForManagerQuery, GetExpensesForManagerQueryVariables> & ({ variables: GetExpensesForManagerQueryVariables; skip?: boolean; } | { skip: boolean; }) ) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetExpensesForManagerQuery, GetExpensesForManagerQueryVariables>(GetExpensesForManagerDocument, options);
      }
export function useGetExpensesForManagerLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetExpensesForManagerQuery, GetExpensesForManagerQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetExpensesForManagerQuery, GetExpensesForManagerQueryVariables>(GetExpensesForManagerDocument, options);
        }
// @ts-ignore
export function useGetExpensesForManagerSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetExpensesForManagerQuery, GetExpensesForManagerQueryVariables>): Apollo.UseSuspenseQueryResult<GetExpensesForManagerQuery, GetExpensesForManagerQueryVariables>;
export function useGetExpensesForManagerSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetExpensesForManagerQuery, GetExpensesForManagerQueryVariables>): Apollo.UseSuspenseQueryResult<GetExpensesForManagerQuery | undefined, GetExpensesForManagerQueryVariables>;
export function useGetExpensesForManagerSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetExpensesForManagerQuery, GetExpensesForManagerQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetExpensesForManagerQuery, GetExpensesForManagerQueryVariables>(GetExpensesForManagerDocument, options);
        }
export type GetExpensesForManagerQueryHookResult = ReturnType<typeof useGetExpensesForManagerQuery>;
export type GetExpensesForManagerLazyQueryHookResult = ReturnType<typeof useGetExpensesForManagerLazyQuery>;
export type GetExpensesForManagerSuspenseQueryHookResult = ReturnType<typeof useGetExpensesForManagerSuspenseQuery>;
export type GetExpensesForManagerQueryResult = Apollo.QueryResult<GetExpensesForManagerQuery, GetExpensesForManagerQueryVariables>;
export const CreateExpenseDocument = gql`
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
export const DecideExpenseDocument = gql`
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
export type DecideExpenseMutationFn = Apollo.MutationFunction<DecideExpenseMutation, DecideExpenseMutationVariables>;

/**
 * __useDecideExpenseMutation__
 *
 * To run a mutation, you first call `useDecideExpenseMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDecideExpenseMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [decideExpenseMutation, { data, loading, error }] = useDecideExpenseMutation({
 *   variables: {
 *      expenseId: // value for 'expenseId'
 *      input: // value for 'input'
 *   },
 * });
 */
export function useDecideExpenseMutation(baseOptions?: Apollo.MutationHookOptions<DecideExpenseMutation, DecideExpenseMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<DecideExpenseMutation, DecideExpenseMutationVariables>(DecideExpenseDocument, options);
      }
export type DecideExpenseMutationHookResult = ReturnType<typeof useDecideExpenseMutation>;
export type DecideExpenseMutationResult = Apollo.MutationResult<DecideExpenseMutation>;
export type DecideExpenseMutationOptions = Apollo.BaseMutationOptions<DecideExpenseMutation, DecideExpenseMutationVariables>;