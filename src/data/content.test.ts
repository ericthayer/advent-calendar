import { describe, expect, it } from 'vitest';
import { config } from './config';
import { questionById, questions } from './trivia';
import { works } from './works';

describe('content', () => {
  it('has one work per storey, in order', () => {
    expect(works.map((work) => work.day)).toEqual(Array.from({ length: config.days }, (_, i) => i + 1));
  });

  it('gives every storey its own question', () => {
    const ids = works.map((work) => work.questionId);
    expect(new Set(ids).size).toBe(config.days);
    ids.forEach((id) => expect(questionById(id).id).toBe(id));
  });

  it('has well-formed questions that link to their law', () => {
    expect(new Set(questions.map((question) => question.id)).size).toBe(questions.length);
    for (const question of questions) {
      expect(question.url).toMatch(/^https:\/\/lawsofux\.com\/[A-Za-z0-9%-]+\/$/);
      expect(new Set(question.options).size).toBe(4);
      expect(question.options[question.correct]).toBeTruthy();
    }
  });
});
