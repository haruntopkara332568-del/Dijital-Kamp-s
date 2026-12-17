import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// public/gunes-sistemi derlenmiş bir pakettir; kaynak proje bu depoda değildir (bkz. docs/DURUM.md).
const dir = join(process.cwd(), 'public/gunes-sistemi');
const html = readFileSync(join(dir, 'index.html'), 'utf8');
const scriptName = /src="\.\/assets\/([^"]+\.js)"/.exec(html)![1];
const bundle = readFileSync(join(dir, 'assets', scriptName), 'utf8');

describe('Güneş Sistemi paketi', () => {
  it('yardım metni çocuğa "sen" diye seslenir (D-041)', () => {
    expect(bundle).toContain('Modeli döndürmek için sürükle.');
    expect(bundle).not.toMatch(/sürükleyin|parmağınızı|kullanın\.|tıklayın/);
  });

  it('erişilebilirlik eki yüklenir: gizlenen düğme yazıları ekran okuyucuya kalır (D-016)', () => {
    expect(html).toContain('./assets/erisilebilirlik-v1.css');
    const css = readFileSync(join(dir, 'assets', 'erisilebilirlik-v1.css'), 'utf8');
    for (const selector of ['.tool-label,.body-name', '.free span:not(.icon)', '.picker-stepper .picker-name']) {
      expect(css).toContain(selector);
    }
    expect(css).toMatch(/clip-path:inset\(50%\)/);
  });

  it('içeriği değişen paket yeni adla yayımlanır (yıllık önbellek)', () => {
    const scripts = readdirSync(join(dir, 'assets')).filter((name) => name.endsWith('.js'));
    expect(scripts).toEqual([scriptName]);
    expect(scriptName).not.toBe('index-DKYM9qrH-v2.js');
  });
});
