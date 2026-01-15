import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
	return twMerge(clsx(inputs));
}

// Map of currencies to their symbols
const CURRENCY_SYMBOLS = {
	'XAF': 'XAF',
	'EUR': '€',
	'USD': '$',
	'GBP': '£',
	'JPY': '¥',
	'CAD': 'C$',
	'AUD': 'A$',
	'CHF': 'CHF',
	'CNY': '¥',
	'INR': '₹',
	'MXN': '$',
	'BRL': 'R$',
	'ZAR': 'R'
};

export function getCurrencySymbol(currencyCode = 'XAF') {
	return CURRENCY_SYMBOLS[currencyCode] || currencyCode;
}

// Format price in CFA Franc (XAF) - for components using default currency
export function formatPrice(price) {
	return new Intl.NumberFormat('fr-CM', {
		style: 'currency',
		currency: 'XAF',
		minimumFractionDigits: 0,
		maximumFractionDigits: 0,
	}).format(price);
}

// Format large price with thousands separator
export function formatPriceDetailed(price) {
	return new Intl.NumberFormat('fr-CM', {
		style: 'currency',
		currency: 'XAF',
		minimumFractionDigits: 0,
	}).format(price);
}

// Format price with custom currency
export function formatPriceWithCurrency(price, currencyCode = 'XAF') {
	const numPrice = parseFloat(price) || 0;
	const symbol = getCurrencySymbol(currencyCode);
	
	// For currencies with no decimal places (like XAF)
	if (['XAF', 'JPY', 'KRW', 'VND'].includes(currencyCode)) {
		return `${numPrice.toLocaleString('fr-FR')} ${symbol}`;
	}
	
	// For currencies with 2 decimal places
	return `${numPrice.toFixed(2)} ${symbol}`;
}