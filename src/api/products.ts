import type { Product } from '../types/product'

const API_BASE = 'https://api.escuelajs.co/api/v1'

/**
 * Lấy toàn bộ sản phẩm từ API
 */
export async function getAllProducts(): Promise<Product[]> {
  const res = await fetch(`${API_BASE}/products`)
  if (!res.ok) throw new Error('Không thể tải danh sách sản phẩm')
  return res.json()
}
