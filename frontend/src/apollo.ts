import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client'

export const apolloClient = new ApolloClient({
  // '/graphql' ถูก proxy ไปที่ backend (ดู vite.config.ts)
  link: new HttpLink({ uri: '/graphql' }),
  cache: new InMemoryCache(),
})
