import { CatalogMovie, CatalogImportResult } from '../models/movieModel';

export function validateMovieRecord(record: unknown, rowIndex: number): { valid: boolean; error?: { row: number; id?: string; message: string } } {
  if (!record || typeof record !== 'object') {
    return {
      valid: false,
      error: { row: rowIndex, message: 'Record is not a valid object.' },
    };
  }

  const rec = record as Partial<CatalogMovie>;
  const recordId = typeof rec.id === 'string' ? rec.id : undefined;

  if (!rec.id || typeof rec.id !== 'string' || rec.id.trim() === '') {
    return {
      valid: false,
      error: { row: rowIndex, id: recordId, message: 'Missing or invalid required field: id.' },
    };
  }

  if (!rec.title || typeof rec.title !== 'object' || typeof rec.title.en !== 'string') {
    return {
      valid: false,
      error: { row: rowIndex, id: recordId, message: 'Missing or invalid required field: title (must include English).' },
    };
  }

  if (!rec.releaseYear || typeof rec.releaseYear !== 'number' || rec.releaseYear < 1888) {
    return {
      valid: false,
      error: { row: rowIndex, id: recordId, message: 'Missing or invalid required field: releaseYear.' },
    };
  }

  if (!rec.contentType || (rec.contentType !== 'movie' && rec.contentType !== 'series')) {
    return {
      valid: false,
      error: { row: rowIndex, id: recordId, message: 'Missing or invalid required field: contentType ("movie" or "series").' },
    };
  }

  if (!Array.isArray(rec.genres) || rec.genres.length === 0) {
    return {
      valid: false,
      error: { row: rowIndex, id: recordId, message: 'Missing or invalid required field: genres (non-empty array).' },
    };
  }

  return { valid: true };
}

export function validateCatalogBatch(records: unknown[], existingMovies: CatalogMovie[] = []): CatalogImportResult {
  if (!Array.isArray(records)) {
    return {
      success: false,
      importedCount: 0,
      invalidCount: 0,
      errors: [{ row: 0, message: 'Import payload must be a JSON array of movie records.' }],
      duplicates: [],
    };
  }

  const errors: { row: number; id?: string; message: string }[] = [];
  const duplicates: string[] = [];
  const validRecords: CatalogMovie[] = [];
  const seenIdsInBatch = new Set<string>();
  const existingIdSet = new Set(existingMovies.map((m) => m.id));

  records.forEach((rawRecord, index) => {
    const rowNum = index + 1;
    const validation = validateMovieRecord(rawRecord, rowNum);
    if (!validation.valid && validation.error) {
      errors.push(validation.error);
      return;
    }

    const movie = rawRecord as CatalogMovie;
    if (seenIdsInBatch.has(movie.id) || existingIdSet.has(movie.id)) {
      duplicates.push(movie.id);
      errors.push({ row: rowNum, id: movie.id, message: `Duplicate movie ID detected: "${movie.id}".` });
      return;
    }

    seenIdsInBatch.add(movie.id);
    validRecords.push(movie);
  });

  return {
    success: errors.length === 0,
    importedCount: validRecords.length,
    invalidCount: errors.length,
    errors,
    duplicates,
  };
}
