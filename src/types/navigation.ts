export type ScreenRoute =
  | '/'
  | '/create'
  | '/home'
  | '/island'
  | '/actions'
  | '/leader'
  | '/report'
  | '/universe';

export interface NavItem {
  path: ScreenRoute;
  label: string;
  shortLabel: string;
  screenNumber: number;
}
