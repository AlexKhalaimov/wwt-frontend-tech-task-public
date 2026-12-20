import { create } from 'zustand'

import { SearchRequestFilter } from '../api/types/SearchRequest/SearchRequestFilter'

interface AppliedFiltersState {
	filters: SearchRequestFilter
	setFilters: (filters: SearchRequestFilter) => void
}

export const useAppliedFilters = create<AppliedFiltersState>(set => ({
	filters: [],
	setFilters: filters => set({ filters })
}))
