import { useEffect, useState, useMemo } from 'react'
import { getAllProducts } from './api/products'
import type { Product } from './types/product'
import './App.css'

type SortField = 'title' | 'price' | null
type SortOrder = 'asc' | 'desc'

const PAGE_SIZES = [5, 10, 20] as const

function App() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState<number>(10)
  const [sortField, setSortField] = useState<SortField>(null)
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc')

  useEffect(() => {
    getAllProducts()
      .then(setProducts)
      .catch((e) => setError(e?.message ?? 'Lỗi tải dữ liệu'))
      .finally(() => setLoading(false))
  }, [])

  const filteredAndSorted = useMemo(() => {
    let list = products.filter((p) =>
      p.title.toLowerCase().includes(search.toLowerCase().trim())
    )
    if (sortField) {
      list = [...list].sort((a, b) => {
        const aVal = sortField === 'title' ? a.title : a.price
        const bVal = sortField === 'title' ? b.title : b.price
        if (typeof aVal === 'string' && typeof bVal === 'string') {
          return sortOrder === 'asc'
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal)
        }
        return sortOrder === 'asc'
          ? (aVal as number) - (bVal as number)
          : (bVal as number) - (aVal as number)
      })
    }
    return list
  }, [products, search, sortField, sortOrder])

  const totalPages = Math.ceil(filteredAndSorted.length / pageSize) || 1
  const currentPage = Math.min(page, totalPages)
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredAndSorted.slice(start, start + pageSize)
  }, [filteredAndSorted, currentPage, pageSize])

  const toggleSort = (field: 'title' | 'price') => {
    if (sortField === field) {
      setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortOrder('asc')
    }
    setPage(1)
  }

  if (loading) return <div className="loading">Đang tải...</div>
  if (error) return <div className="error">Lỗi: {error}</div>

  return (
    <div className="app">
      <h1>Quản lý sản phẩm</h1>

      <div className="toolbar">
        <label>
          Tìm theo tên:
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="Nhập tên sản phẩm..."
          />
        </label>

        <div className="sorts">
          <span>Sắp xếp:</span>
          <button
            type="button"
            onClick={() => toggleSort('title')}
            className={sortField === 'title' ? 'active' : ''}
          >
            Tên {sortField === 'title' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}
          </button>
          <button
            type="button"
            onClick={() => toggleSort('price')}
            className={sortField === 'price' ? 'active' : ''}
          >
            Giá {sortField === 'price' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}
          </button>
        </div>

        <label>
          Số dòng/trang:
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value))
              setPage(1)
            }}
          >
            {PAGE_SIZES.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="table-wrap">
        <table className="product-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Hình ảnh</th>
              <th>Tên</th>
              <th>Giá</th>
              <th>Danh mục</th>
              <th>Mô tả</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td className="cell-images">
                  {p.images?.length
                    ? p.images.map((url, i) => (
                        <img
                          key={i}
                          src={url}
                          alt={`${p.title} ${i + 1}`}
                          loading="lazy"
                        />
                      ))
                    : '—'}
                </td>
                <td>{p.title}</td>
                <td>{p.price.toLocaleString()}</td>
                <td>{p.category?.name ?? '—'}</td>
                <td className="cell-desc">{p.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => setPage((x) => x - 1)}
        >
          Trước
        </button>
        <span>
          Trang {currentPage} / {totalPages} (tổng {filteredAndSorted.length}{' '}
          sản phẩm)
        </span>
        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => setPage((x) => x + 1)}
        >
          Sau
        </button>
      </div>
    </div>
  )
}

export default App
