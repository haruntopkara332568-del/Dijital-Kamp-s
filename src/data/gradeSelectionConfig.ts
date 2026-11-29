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
