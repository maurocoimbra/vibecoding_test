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
  amount: Scalars['String']['input'];
  description: Scalars['String']['input'];
  userId: Scalars['UUID']['input'];
};

export type CreateMessageInput = {
  content: Scalars['String']['input'];
};

export type Expense = {
  __typename?: 'Expense';
  amount: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  decisionNote?: Maybe<Scalars['String']['output']>;
  description: Scalars['String']['output'];
  id: Scalars['UUID']['output'];
  reviewedAt?: Maybe<Scalars['DateTime']['output']>;
  reviewedByManagerId?: Maybe<Scalars['UUID']['output']>;
  status: ExpenseStatus;
  updatedAt: Scalars['DateTime']['output'];
  userId: Scalars['UUID']['output'];
};

export enum ExpenseStatus {
  Approved = 'approved',
  Pending = 'pending',
  Rejected = 'rejected'
}

export type Manager = {
  __typename?: 'Manager';
  createdAt: Scalars['DateTime']['output'];
  email: Scalars['String']['output'];
  id: Scalars['UUID']['output'];
  name: Scalars['String']['output'];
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
  reviewExpense: Expense;
};


export type MutationCreateExpenseArgs = {
  input: CreateExpenseInput;
};


export type MutationCreateMessageArgs = {
  input: CreateMessageInput;
};


export type MutationReviewExpenseArgs = {
  input: ReviewExpenseInput;
};

export type Query = {
  __typename?: 'Query';
  expenses: Array<Expense>;
  latestMessages: Array<Message>;
  managerById?: Maybe<Manager>;
  userById?: Maybe<User>;
};


export type QueryExpensesArgs = {
  limit?: Scalars['Int']['input'];
  userId?: InputMaybe<Scalars['UUID']['input']>;
};


export type QueryLatestMessagesArgs = {
  limit?: Scalars['Int']['input'];
};


export type QueryManagerByIdArgs = {
  managerId: Scalars['UUID']['input'];
};


export type QueryUserByIdArgs = {
  userId: Scalars['UUID']['input'];
};

export type ReviewExpenseInput = {
  decisionNote: Scalars['String']['input'];
  expenseId: Scalars['UUID']['input'];
  managerId: Scalars['UUID']['input'];
  status: ExpenseStatus;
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

export type GetExpensesQueryVariables = Exact<{
  userId?: InputMaybe<Scalars['UUID']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
}>;


export type GetExpensesQuery = { __typename?: 'Query', expenses: Array<{ __typename?: 'Expense', id: any, userId: any, amount: string, description: string, status: ExpenseStatus, decisionNote?: string | null, reviewedByManagerId?: any | null, reviewedAt?: any | null, createdAt: any, updatedAt: any }> };

export type CreateExpenseMutationVariables = Exact<{
  input: CreateExpenseInput;
}>;


export type CreateExpenseMutation = { __typename?: 'Mutation', createExpense: { __typename?: 'Expense', id: any, userId: any, amount: string, description: string, status: ExpenseStatus, decisionNote?: string | null, reviewedByManagerId?: any | null, reviewedAt?: any | null, createdAt: any, updatedAt: any } };

export type ReviewExpenseMutationVariables = Exact<{
  input: ReviewExpenseInput;
}>;


export type ReviewExpenseMutation = { __typename?: 'Mutation', reviewExpense: { __typename?: 'Expense', id: any, userId: any, amount: string, description: string, status: ExpenseStatus, decisionNote?: string | null, reviewedByManagerId?: any | null, reviewedAt?: any | null, createdAt: any, updatedAt: any } };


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
export const GetExpensesDocument = gql`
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

/**
 * __useGetExpensesQuery__
 *
 * To run a query within a React component, call `useGetExpensesQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetExpensesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetExpensesQuery({
 *   variables: {
 *      userId: // value for 'userId'
 *      limit: // value for 'limit'
 *   },
 * });
 */
export function useGetExpensesQuery(baseOptions?: Apollo.QueryHookOptions<GetExpensesQuery, GetExpensesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<GetExpensesQuery, GetExpensesQueryVariables>(GetExpensesDocument, options);
      }
export function useGetExpensesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<GetExpensesQuery, GetExpensesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<GetExpensesQuery, GetExpensesQueryVariables>(GetExpensesDocument, options);
        }
// @ts-ignore
export function useGetExpensesSuspenseQuery(baseOptions?: Apollo.SuspenseQueryHookOptions<GetExpensesQuery, GetExpensesQueryVariables>): Apollo.UseSuspenseQueryResult<GetExpensesQuery, GetExpensesQueryVariables>;
export function useGetExpensesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetExpensesQuery, GetExpensesQueryVariables>): Apollo.UseSuspenseQueryResult<GetExpensesQuery | undefined, GetExpensesQueryVariables>;
export function useGetExpensesSuspenseQuery(baseOptions?: Apollo.SkipToken | Apollo.SuspenseQueryHookOptions<GetExpensesQuery, GetExpensesQueryVariables>) {
          const options = baseOptions === Apollo.skipToken ? baseOptions : {...defaultOptions, ...baseOptions}
          return Apollo.useSuspenseQuery<GetExpensesQuery, GetExpensesQueryVariables>(GetExpensesDocument, options);
        }
export type GetExpensesQueryHookResult = ReturnType<typeof useGetExpensesQuery>;
export type GetExpensesLazyQueryHookResult = ReturnType<typeof useGetExpensesLazyQuery>;
export type GetExpensesSuspenseQueryHookResult = ReturnType<typeof useGetExpensesSuspenseQuery>;
export type GetExpensesQueryResult = Apollo.QueryResult<GetExpensesQuery, GetExpensesQueryVariables>;
export const CreateExpenseDocument = gql`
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
export const ReviewExpenseDocument = gql`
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
export type ReviewExpenseMutationFn = Apollo.MutationFunction<ReviewExpenseMutation, ReviewExpenseMutationVariables>;

/**
 * __useReviewExpenseMutation__
 *
 * To run a mutation, you first call `useReviewExpenseMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useReviewExpenseMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [reviewExpenseMutation, { data, loading, error }] = useReviewExpenseMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useReviewExpenseMutation(baseOptions?: Apollo.MutationHookOptions<ReviewExpenseMutation, ReviewExpenseMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<ReviewExpenseMutation, ReviewExpenseMutationVariables>(ReviewExpenseDocument, options);
      }
export type ReviewExpenseMutationHookResult = ReturnType<typeof useReviewExpenseMutation>;
export type ReviewExpenseMutationResult = Apollo.MutationResult<ReviewExpenseMutation>;
export type ReviewExpenseMutationOptions = Apollo.BaseMutationOptions<ReviewExpenseMutation, ReviewExpenseMutationVariables>;