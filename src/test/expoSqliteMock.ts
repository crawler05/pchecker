const values = new Map<string, string>();

const database = {
  async execAsync(_source: string): Promise<void> {},
  async getAllAsync<T>(_source: string): Promise<T[]> {
    const rows = Array.from(values, ([key, value]) => ({ key, value }));
    return rows as T[];
  },
  async getFirstAsync<T>(
    _source: string,
    params: ReadonlyArray<unknown>,
  ): Promise<T | null> {
    const key = String(params[0]);
    if (!values.has(key)) {
      return null;
    }
    return { value: values.get(key) } as T;
  },
  async runAsync(
    source: string,
    params: ReadonlyArray<unknown>,
  ): Promise<{ lastInsertRowId: number; changes: number }> {
    if (source.includes('DELETE FROM')) {
      values.clear();
    } else if (source.includes('INSERT')) {
      values.set(String(params[0]), String(params[1]));
    }
    return { lastInsertRowId: 0, changes: 1 };
  },
  async withTransactionAsync(task: () => Promise<void>): Promise<void> {
    await task();
  },
};

export async function openDatabaseAsync(): Promise<typeof database> {
  return database;
}

export function resetExpoSqliteMock(): void {
  values.clear();
}
