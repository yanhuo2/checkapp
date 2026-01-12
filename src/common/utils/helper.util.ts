export const cleanTrimForString = (str?: any): string => {
    return (str ?? '').toString().replace(/\s/g, '');
}