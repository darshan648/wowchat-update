import { paths } from 'src/routes/paths';

import { View500 } from 'src/pages/error/view';

import { TableCustom } from 'src/components/table';
import { RecaptchaProviderWrapper } from 'src/components/google-recaptcha-provider';

import { TenantForm } from './tenant-form';
import { useTenantList } from '../hooks/use-tenant-list';

export function TenantListView() {
  const { listManager, tableConfig, tenantsTableHead, state, handlers, t } = useTenantList();

  const editHref = (id: string): string => paths.tenant.details(id);

  if (state.fetchError) return <View500 />;

  return (
    <>
      <TableCustom
        columns={tenantsTableHead}
        data={listManager.data}
        actionButton={t('CREATE_TENANT')}
        actionButtonHandler={handlers.handleNewButtonClick}
        editHref={editHref}
        handleDeleteRecords={handlers.handleDeleteTenant}
        {...tableConfig}
        moduleName="tenants"
        isSelectRowPremission
      />

      {state.tenantFormDialog.value && (
        <RecaptchaProviderWrapper>
          <TenantForm
            tenantFormDialog={{
              value: state.tenantFormDialog.value,
              onTrue: state.tenantFormDialog.onTrue,
              onFalse: state.tenantFormDialog.onFalse,
              onToggle: state.tenantFormDialog.onToggle,
              setValue: (value: boolean | ((prev: boolean) => boolean)) => {
                const newValue = typeof value === 'function' ? value(state.tenantFormDialog.value) : value;
                state.tenantFormDialog.setValue(newValue);
              },
            }}
            open={state.tenantFormDialog.value}
            onClose={state.tenantFormDialog.onFalse}
            selectedTenant={state.selectedTenant}
            _tenantList={listManager.data}
            setLoader={tableConfig.setLoader}
            getTenantsListFunc={handlers.getTenantsListFunc}
            pageLimit={tableConfig.pageLimit}
            isTeantListView
            queryParams={tableConfig.queryParams as any}
          />
        </RecaptchaProviderWrapper>
      )}
    </>
  );
}
