import { JSONPath } from 'jsonpath-plus';

export function resolvePath(obj: any, path: string) {
    try {
        if(path.startsWith('$')) {
            const res = JSONPath({ path, json: obj });
            if(Array.isArray(res)) {
                return res.length > 0 ? res[0] : undefined;
            }
            return res;
        }
        const parts = path.split('.');
        let cur: any = obj;
        for(const p of parts) {
            if(cur == null) {
                return undefined;
            }
            cur = cur[p];
        }
        return cur;
    } catch(e) {
        return undefined;
    }
}