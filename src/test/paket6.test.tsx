import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { doctorPatientCharacterId, doctorPatientDative, doctorPatientName } from '@/src/data/doctorVisitContent';
import { WALK_ERROR_MESSAGES, WALK_ERROR_TEXT } from '@/src/data/walkMessages';
import {
  CAREER_ESCAPE_SCENES, CAREER_EXIT_TEXT, CareerExitConfirm,
} from '@/src/features/walkable/components/CareerExitConfirm';

describe('Paket 6', () => {
  it('doktorda hasta, oyuncu Deniz ise Arda olur; değilse Deniz', () => {
    expect(doctorPatientCharacterId('deniz')).toBe('arda');
    expect(doctorPatientCharacterId('arda')).toBe('deniz');
    expect(doctorPatientCharacterId(null)).toBe('deniz');
    expect(doctorPatientName('deniz')).not.toBe(doctorPatientName('arda'));
    expect(doctorPatientDative('deniz')).toMatch(/^Arda/);
    expect(doctorPatientDative('arda')).toMatch(/^Deniz/);
  });

  it('meslek sahnesinden çıkış önce sorulur; Hayır devam ettirir, Evet çıkarır', () => {
    const onStay = vi.fn();
    const onLeave = vi.fn();
    render(<CareerExitConfirm onStay={onStay} onLeave={onLeave} />);
    expect(screen.getByRole('alertdialog')).toHaveTextContent(CAREER_EXIT_TEXT.question);
    expect(screen.getByRole('button', { name: CAREER_EXIT_TEXT.stay })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: CAREER_EXIT_TEXT.stay }));
    expect(onStay).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: CAREER_EXIT_TEXT.leave }));
    expect(onLeave).toHaveBeenCalledTimes(1);
  });

  it('Ay görevi kendi dönüşünü kullanır, diğer meslekler Esc ile sorar', () => {
    expect(CAREER_ESCAPE_SCENES.has('discovery_doctor')).toBe(true);
    expect(CAREER_ESCAPE_SCENES.has('discovery_architect')).toBe(true);
    expect([...CAREER_ESCAPE_SCENES].some((scene) => scene.includes('moon'))).toBe(false);
  });

  it('yalnız gerçek hatalar hata mesajı sayılır', () => {
    expect(WALK_ERROR_MESSAGES.has(WALK_ERROR_TEXT.unreachable)).toBe(true);
    expect(WALK_ERROR_MESSAGES.has(WALK_ERROR_TEXT.prepareFailed)).toBe(true);
    expect(WALK_ERROR_MESSAGES.has('Ay’a gidiyorsun…')).toBe(false);
  });
});
