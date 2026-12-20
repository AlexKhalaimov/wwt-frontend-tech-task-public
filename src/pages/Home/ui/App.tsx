import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { FilterItem, FilterType } from '../../../shared/api/types/Filter'
import { SearchRequestFilter } from '../../../shared/api/types/SearchRequest/SearchRequestFilter'
import { useAppliedFilters } from '../../../shared/store/appliedFilters'
import filterData from '../../../shared/temp/filterData.json'

const items = filterData.filterItems as FilterItem[]

export const App = () => {
	const { t } = useTranslation()
	const appliedFilters = useAppliedFilters(state => state.filters)
	const setAppliedFilters = useAppliedFilters(state => state.setFilters)
	const [isOpen, setIsOpen] = useState(false)
	const [isConfirming, setIsConfirming] = useState(false)
	const [draft, setDraft] = useState<SearchRequestFilter>([])

	const openFilters = () => {
		setDraft(
			appliedFilters.map(filter => ({
				...filter,
				optionsIds: [...filter.optionsIds]
			}))
		)
		setIsConfirming(false)
		setIsOpen(true)
	}

	const toggleOption = (filterId: string, optionId: string) => {
		setDraft(current => {
			const currentFilter = current.find(filter => filter.id === filterId)
			const optionsIds = new Set(currentFilter?.optionsIds ?? [])
			if (optionsIds.has(optionId)) {
				optionsIds.delete(optionId)
			} else {
				optionsIds.add(optionId)
			}
			return [
				...current.filter(filter => filter.id !== filterId),
				...(optionsIds.size > 0
					? [
							{
								id: filterId,
								type: FilterType.OPTION,
								optionsIds: [...optionsIds]
							}
						]
					: [])
			]
		})
	}

	const closeAll = () => {
		setIsConfirming(false)
		setIsOpen(false)
	}

	return (
		<main className="min-h-screen bg-slate-50 px-5 py-12 text-slate-800">
			<section className="mx-auto max-w-5xl rounded-2xl bg-white p-8 shadow-sm">
				<h1 className="text-3xl font-semibold">{t('filter:homeTitle')}</h1>
				<button
					className="mt-6 rounded-xl bg-orange-500 px-8 py-4 font-semibold text-white hover:bg-orange-600"
					onClick={openFilters}
				>
					{t('filter:open')}
				</button>
				<h2 className="mt-8 text-lg font-medium">{t('filter:current')}</h2>
				<pre className="mt-3 overflow-auto rounded-lg bg-slate-100 p-4 text-sm">
					{JSON.stringify(appliedFilters, null, 2)}
				</pre>
			</section>
			{isOpen && (
				<div
					className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm"
					onMouseDown={event => {
						if (event.target === event.currentTarget) {
							closeAll()
						}
					}}
				>
					<section
						role="dialog"
						aria-modal="true"
						aria-labelledby="filter-title"
						className="relative flex max-h-[92vh] w-full max-w-6xl flex-col rounded-2xl bg-white px-6 md:px-10"
					>
						<header className="sticky top-0 z-10 border-b border-slate-300 bg-white py-5 text-center">
							<h2
								id="filter-title"
								className="text-3xl font-medium"
							>
								{t('filter:title')}
							</h2>
							<button
								aria-label={t('filter:close')}
								className="absolute right-0 top-5 text-3xl leading-none"
								onClick={closeAll}
							>
								×
							</button>
						</header>
						<div className="overflow-y-auto pl-[2px]">
							{items.map(item => (
								<fieldset
									key={item.id}
									className="border-b border-slate-300 py-6"
								>
									<legend className="mb-4 text-xl font-medium">
										{item.name}
									</legend>
									<div className="grid gap-x-8 gap-y-4 md:grid-cols-2 lg:grid-cols-3">
										{item.options.map(option => {
											const checked =
												draft
													.find(filter => filter.id === item.id)
													?.optionsIds.includes(option.id) ?? false
											return (
												<label
													key={option.id}
													className="flex cursor-pointer items-start gap-3 text-base leading-6"
												>
													<input
														className="mt-1 size-5 accent-orange-500"
														type="checkbox"
														checked={checked}
														onChange={() => toggleOption(item.id, option.id)}
													/>
													<span>
														{option.name}
														{option.description && (
															<span className="mt-1 block text-sm text-slate-500">
																{option.description}
															</span>
														)}
													</span>
												</label>
											)
										})}
									</div>
								</fieldset>
							))}
						</div>
						<footer className="flex items-center justify-between border-t border-slate-300 py-5">
							<span
								className="w-28"
								aria-hidden="true"
							/>
							<button
								className="rounded-xl bg-orange-500 px-12 py-4 text-lg font-semibold text-white hover:bg-orange-600"
								onClick={() => setIsConfirming(true)}
							>
								{t('filter:apply')}
							</button>
							<button
								className="rounded-lg px-4 py-3 text-sm font-medium text-slate-700 underline underline-offset-4 hover:text-orange-600"
								onClick={() => setDraft([])}
							>
								{t('filter:clearAll')}
							</button>
						</footer>
					</section>
					{isConfirming && (
						<div className="absolute inset-0 z-20 flex items-start justify-center bg-slate-900/30 pt-[18vh] backdrop-blur-sm">
							<section
								role="dialog"
								aria-modal="true"
								aria-labelledby="confirm-title"
								className="relative w-[min(90vw,900px)] rounded-2xl bg-white px-6 py-8 text-center shadow-xl md:px-12"
							>
								<button
									aria-label={t('filter:close')}
									className="absolute right-6 top-5 text-3xl"
									onClick={() => setIsConfirming(false)}
								>
									×
								</button>
								<h2
									id="confirm-title"
									className="text-2xl font-medium md:text-4xl"
								>
									{t('filter:confirm')}
								</h2>
								<div className="mt-12 flex flex-col justify-center gap-4 sm:flex-row">
									<button
										className="rounded-xl border-2 border-slate-300 px-8 py-4 font-semibold"
										onClick={closeAll}
									>
										{t('filter:useOld')}
									</button>
									<button
										className="rounded-xl bg-orange-500 px-8 py-4 font-semibold text-white hover:bg-orange-600"
										onClick={() => {
											setAppliedFilters(draft)
											closeAll()
										}}
									>
										{t('filter:applyNew')}
									</button>
								</div>
							</section>
						</div>
					)}
				</div>
			)}
		</main>
	)
}
