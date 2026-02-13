import type { CSSObject, Breakpoint } from '@mui/material/styles';
import type { TypographyOptions } from '@mui/material/styles/createTypography';

import { pxToRem, setFont } from 'minimal-shared/utils';

import { createTheme as getTheme } from '@mui/material/styles';

import { themeConfig } from '../theme-config';

// ----------------------------------------------------------------------

/**
 * TypeScript (type definition and extension)
 * @to {@link file://./../extend-theme-types.d.ts}
 */
export type FontStyleExtend = {
	fontWeightSemiBold: CSSObject['fontWeight'];
	fontSecondaryFamily: CSSObject['fontFamily'];
};

export type ResponsiveFontSizesInput = Partial<Record<Breakpoint, number>>;
export type ResponsiveFontSizesResult = Record<string, { fontSize: string }>;

const defaultMuiTheme = getTheme();

function responsiveFontSizes(obj: ResponsiveFontSizesInput): ResponsiveFontSizesResult {
	const breakpoints: Breakpoint[] = defaultMuiTheme.breakpoints.keys;

	return breakpoints.reduce((acc, breakpoint) => {
		const value = obj[breakpoint];

		if (value !== undefined && value >= 0) {
			acc[defaultMuiTheme.breakpoints.up(breakpoint)] = {
				fontSize: pxToRem(value),
			};
		}

		return acc;
	}, {} as ResponsiveFontSizesResult);
}

// ----------------------------------------------------------------------

const primaryFont = setFont(themeConfig.fontFamily.primary);
const secondaryFont = setFont(themeConfig.fontFamily.secondary);

export const typography: TypographyOptions = {
	fontFamily: primaryFont,
	fontSecondaryFamily: secondaryFont,
	fontWeightLight: '300',
	fontWeightRegular: '400',
	fontWeightMedium: '500',
	fontWeightSemiBold: '600',
	fontWeightBold: '700',
	h1: {
		fontFamily: secondaryFont,
		fontWeight: 700,
		lineHeight: 1.25,
		fontSize: pxToRem(36),
		...responsiveFontSizes({ sm: 40, md: 44, lg: 48 }),
	},
	h2: {
		fontFamily: secondaryFont,
		fontWeight: 700,
		lineHeight: 1.3,
		fontSize: pxToRem(30),
		...responsiveFontSizes({ sm: 34, md: 36, lg: 40 }),
	},
	h3: {
		fontFamily: secondaryFont,
		fontWeight: 600,
		lineHeight: 1.35,
		fontSize: pxToRem(24),
		...responsiveFontSizes({ sm: 26, md: 28, lg: 32 }),
	},
	h4: {
		fontWeight: 600,
		lineHeight: 1.4,
		fontSize: pxToRem(20),
		...responsiveFontSizes({ md: 22 }),
	},
	h5: {
		fontWeight: 600,
		lineHeight: 1.45,
		fontSize: pxToRem(18),
		...responsiveFontSizes({ sm: 19 }),
	},
	h6: {
		fontWeight: 600,
		lineHeight: 1.5,
		fontSize: pxToRem(16),
		...responsiveFontSizes({ sm: 17 }),
	},
	subtitle1: {
		fontWeight: 500,
		lineHeight: 1.5,
		fontSize: pxToRem(15),
	},
	subtitle2: {
		fontWeight: 500,
		lineHeight: 1.45,
		fontSize: pxToRem(14),
	},
	body1: {
		lineHeight: 1.6,
		fontSize: pxToRem(16),
	},
	body2: {
		lineHeight: 1.55,
		fontSize: pxToRem(14),
	},
	caption: {
		lineHeight: 1.4,
		fontSize: pxToRem(12),
	},
	overline: {
		fontWeight: 600,
		lineHeight: 1.4,
		fontSize: pxToRem(12),
		textTransform: 'uppercase',
		letterSpacing: '0.06em',
	},
	button: {
		fontWeight: 600,
		lineHeight: 1.5,
		fontSize: pxToRem(14),
		textTransform: 'none',
	},
};
