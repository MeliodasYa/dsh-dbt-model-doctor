# dsh-dbt-model-doctor

Zero-token dbt (data build tool) SQL & schema governance auditor: flags hardcoded prod.raw.table names bypassing {{ ref() }}/{{ source() }} DAG lineage, SELECT * schema drift in marts, incremental models lacking unique_key or is_incremental() guards, and schema.yml missing unique/not_null PK tests.

Built for **DeepSeek Harness (`dsh`)**: zero npm dependencies, zero LLM tokens, owner-only API routes.

## Agent tools

- `dbt_model_doctor_scan`: Scan dbt .sql and schema.yml files for hardcoded table refs, SELECT * drift, incremental models missing unique_key/is_incremental, and missing PK tests.
- `dbt_model_doctor_generate_model`: Generate clean dbt incremental model SQL & schema.yml unique/not_null contract from 'modelName=fct_orders uniqueKey=order_id updatedCol=updated_at'.

## Develop

```bash
npm run check
```

## License

MIT
