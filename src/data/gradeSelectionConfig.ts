import type { SupportedGrade } from '@/src/types/campus';

/**
 * Tek bayrakla sınıf düzeyi seçimi adımını, sınıf etiketlerini ve sınıfa bağlı
 * etkinlik ayrımını kontrol eder. Yeniden açmak için değeri true yapmak yeterlidir.
 */
export const SINIF_SECIMI_ACIK = false;

/**
 * Bayrak kapalıyken yeni oluşturulan profillere sessizce yazılan sınıf düzeyi.
 */
export const VARSAYILAN_SINIF_DUZEYI: SupportedGrade = 3;

/**
 * Açık sınıf düzeyleri. Listede olmayanlar "Yakında" görünür ve açılmaz.
 * 2. ve 4. sınıfı geri açmak için: [2, 3, 4]
 */
export const AKTIF_SINIFLAR: SupportedGrade[] = [3];

export const isGradeOpen = (grade: number) => (AKTIF_SINIFLAR as number[]).includes(grade);

/**
 * Ekranda ve etkinliklerde kullanılan sınıf. Profilde kapalı bir sınıf kayıtlıysa
 * kayıt ve ilerleme olduğu gibi kalır; yalnızca varsayılan sınıf gösterilir.
 */
export const openGradeFor = <T extends number | null>(grade: T) =>
  grade === null || isGradeOpen(grade) ? grade : VARSAYILAN_SINIF_DUZEYI;
