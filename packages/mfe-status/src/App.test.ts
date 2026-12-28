import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import App from './App.vue';

describe('@centralis/mfe-status', () => {
  it('renders workspace status cards and filters announcements by category', async () => {
    const wrapper = mount(App);

    expect(wrapper.text()).toContain('Workspace Status & Announcements');
    expect(wrapper.text()).toContain('All Systems Operational');
    expect(wrapper.text()).toContain('Grounded PDF RAG with Apache PDFBox');

    const securityTab = wrapper.findAll('button[role="tab"]').find((b) => b.text() === 'Security');
    expect(securityTab).toBeDefined();
    await securityTab!.trigger('click');

    expect(wrapper.text()).toContain('Institutional @uce.edu.ec Domain Guard');
    expect(wrapper.text()).not.toContain('Pro Scholar Payment Sandbox Enabled');
  });
});
