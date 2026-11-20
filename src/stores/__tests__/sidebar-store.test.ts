import { describe, it, expect, beforeEach } from 'vitest';
import useSidebarStore from '../sidebar-store';

describe('sidebar-store Unit Tests', () => {
  beforeEach(() => {
    useSidebarStore.setState({ isCollapsed: false });
  });

  it('should initialize with isCollapsed as false', () => {
    const state = useSidebarStore.getState();
    expect(state.isCollapsed).toBe(false);
  });

  it('should toggle isCollapsed state', () => {
    const { toggle } = useSidebarStore.getState();
    toggle();
    expect(useSidebarStore.getState().isCollapsed).toBe(true);

    toggle();
    expect(useSidebarStore.getState().isCollapsed).toBe(false);
  });

  it('should explicitly setCollapsed state', () => {
    const { setCollapsed } = useSidebarStore.getState();
    setCollapsed(true);
    expect(useSidebarStore.getState().isCollapsed).toBe(true);

    setCollapsed(false);
    expect(useSidebarStore.getState().isCollapsed).toBe(false);
  });
});
