import crypto from 'crypto';
import pdfParse from 'pdf-parse/lib/pdf-parse.js';
import { MockInterviewAiService, AiProviderError } from './mockInterviewAi.service';
import { ResumeProfile } from '../types/mockInterview.types';

export const RESUME_MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const RESUME_RETENTION_POLICY =
  'Uploaded PDF resumes are processed strictly in volatile server memory and immediately discarded after structured skill, technology, project, and experience extraction. AssistU does not persist raw PDF binaries or full resume text; only the extracted structured profile is linked to your interview session and deleted if you delete the session.';

interface CachedResumeEntry {
  userId: string;
  profile: ResumeProfile;
  expiresAt: number;
}

const RESUME_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour ephemeral setup cache
const parsedResumeCache = new Map<string, CachedResumeEntry>();

export class ResumeValidationError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = 'ResumeValidationError';
    this.statusCode = statusCode;
  }
}

function purgeExpiredCacheEntries(): void {
  const now = Date.now();
  for (const [key, entry] of parsedResumeCache.entries()) {
    if (entry.expiresAt <= now) {
      parsedResumeCache.delete(key);
    }
  }
}

function sanitizeFileName(originalName: string): string {
  const base = originalName.replace(/[/\\]/g, '_').replace(/[^a-zA-Z0-9._ -]/g, '_').trim();
  return base.slice(0, 160) || 'resume.pdf';
}

function validatePdfBuffer(file: Express.Multer.File): void {
  if (!file || !file.buffer || file.buffer.length === 0) {
    throw new ResumeValidationError('Uploaded resume file is empty.');
  }

  if (file.size > RESUME_MAX_FILE_SIZE_BYTES || file.buffer.length > RESUME_MAX_FILE_SIZE_BYTES) {
    throw new ResumeValidationError('Resume PDF exceeds the maximum allowed size of 5 MB.');
  }

  const lowerName = (file.originalname || '').toLowerCase();
  const isPdfExtension = lowerName.endsWith('.pdf');
  const isPdfMime =
    file.mimetype === 'application/pdf' ||
    file.mimetype === 'application/x-pdf' ||
    file.mimetype === 'application/octet-stream';

  if (!isPdfExtension || !isPdfMime) {
    throw new ResumeValidationError('Only valid PDF files (.pdf) are accepted.');
  }

  // Verify PDF magic bytes (%PDF-)
  const header = file.buffer.subarray(0, 5).toString('ascii');
  if (header !== '%PDF-') {
    throw new ResumeValidationError(
      'Invalid PDF file signature. Please upload an authentic, uncorrupted PDF document.'
    );
  }
}

export class ResumeParserService {
  /**
   * Validates an uploaded PDF, extracts text in-memory, extracts grounded structured
   * skills/technologies/projects/experience via Gemini, and immediately discards the PDF buffer.
   */
  static async parseUploadedPdf(
    userId: string,
    file: Express.Multer.File
  ): Promise<{ resumeId: string; profile: ResumeProfile }> {
    validatePdfBuffer(file);

    let extractedText = '';
    let pageCount = 1;

    try {
      const parsed = await pdfParse(file.buffer);
      extractedText = (parsed.text || '')
        .replace(/\u0000/g, ' ')
        .replace(/[ \t]+/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
      pageCount = Math.max(1, parsed.numpages || 1);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to read PDF structure.';
      throw new ResumeValidationError(
        `Could not parse PDF document. Ensure it is not password-protected or corrupted. (${message})`
      );
    } finally {
      // Explicitly release raw binary reference as soon as text extraction finishes
      file.buffer.fill(0);
    }

    const meaningfulAlphaNum = extractedText.replace(/[^a-zA-Z0-9]/g, '');
    if (meaningfulAlphaNum.length < 40) {
      throw new ResumeValidationError(
        'No selectable text could be extracted from this PDF. If it is a scanned image PDF, please export a text-based PDF resume.'
      );
    }

    try {
      const structured = await MockInterviewAiService.extractResumeProfile(extractedText);

      // Clear raw text reference immediately after AI extraction
      extractedText = '';

      const profile: ResumeProfile = {
        fileName: sanitizeFileName(file.originalname),
        pageCount,
        skills: structured.skills,
        technologies: structured.technologies,
        projects: structured.projects,
        experience: structured.experience,
        education: structured.education,
        summary: structured.summary,
        parsedAt: new Date().toISOString(),
        retentionPolicy: RESUME_RETENTION_POLICY,
      };

      purgeExpiredCacheEntries();
      const resumeId = crypto.randomUUID();
      parsedResumeCache.set(resumeId, {
        userId,
        profile,
        expiresAt: Date.now() + RESUME_CACHE_TTL_MS,
      });

      return { resumeId, profile };
    } catch (err: unknown) {
      extractedText = '';
      if (err instanceof AiProviderError) {
        throw err;
      }
      throw new ResumeValidationError(
        err instanceof Error ? err.message : 'Failed to extract structured resume profile.',
        500
      );
    }
  }

  /**
   * Consume a cached parsed resume profile for the owning user and remove it from ephemeral cache.
   */
  static consumeCachedProfile(userId: string, resumeId: string): ResumeProfile | null {
    purgeExpiredCacheEntries();
    const entry = parsedResumeCache.get(resumeId);
    if (!entry || entry.userId !== userId) {
      return null;
    }
    parsedResumeCache.delete(resumeId);
    return entry.profile;
  }
}
