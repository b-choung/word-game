const KEY = 'hint-seen'
type Store = Pick<Storage, 'getItem' | 'setItem'>

/** 첫 방문 안내를 보여줄지. 저장소를 못 쓰면 보여준다. */
export function hintNeeded(storage: () => Store = () => localStorage): boolean {
  try {
    return storage().getItem(KEY) === null
  } catch {
    return true
  }
}

export function dismissHint(storage: () => Store = () => localStorage) {
  try {
    storage().setItem(KEY, '1')
  } catch {
    // 저장하지 못하면 다음 방문에 한 번 더 보여줄 뿐이다
  }
}
