/** Interface terminology only. Stored records and user-authored content retain their values. */
export function camelCopy(value){
 return String(value).replace(/فحول الإبل المملوكة لي|فحول الابل المملوكه لي/g,'الإبل المملوكة لي').replace(/فحول/g,'بعارين').replace(/فحل/g,'بعير');
}
