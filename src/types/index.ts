export interface ProductFilters {
    /** Número da página de resultados, começando em 1. */
    page?: number;
    /** Quantidade de produtos retornados por página. */
    limit?: number;
    /** Preço mínimo incluído nos resultados. */
    minPrice?: number;
    /** Preço máximo incluído nos resultados. */
    maxPrice?: number;
    /** Busca por texto no nome ou na descrição do produto. */
    search?: string;
    /** Campo usado para ordenar os produtos. */
    sortBy?: "price" | "name" | "createdAt";
    /** Direção da ordenação: crescente ou decrescente. */
    sortOrder?: "asc" | "desc";
}
