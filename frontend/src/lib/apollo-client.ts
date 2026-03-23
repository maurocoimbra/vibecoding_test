import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";

const graphqlUri = process.env.NEXT_PUBLIC_GRAPHQL_URL ?? "/api/graphql";

export const client = new ApolloClient({
  link: new HttpLink({
    uri: graphqlUri,
  }),
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: {
      fetchPolicy: "no-cache",
      errorPolicy: "all",
    },
    query: {
      fetchPolicy: "no-cache",
      errorPolicy: "all",
    },
  },
});
