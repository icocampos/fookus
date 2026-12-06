import { createRepositories } from './repositories'

let repositories: ReturnType<typeof createRepositories> | undefined

export const getRepositories = (): ReturnType<typeof createRepositories> => {
  repositories ??= createRepositories()

  return repositories
}
