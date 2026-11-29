import { beforeEach, describe, expect, it } from 'vitest'
import { clearDb } from '@/shared/api'
import { createPavilion, listPavilions } from './pavilion-repo'

beforeEach(clearDb)

describe('pavilion-repo', () => {
  it('создаёт и отдаёт по алфавиту', async () => {
    await createPavilion(' Б-2 ')
    await createPavilion('А-1')
    expect((await listPavilions()).map((p) => p.name)).toStrictEqual(['А-1', 'Б-2'])
  })

  it('пустое название — ошибка', async () => {
    await expect(createPavilion('')).rejects.toThrow('пустым')
  })
})
