export * from '../packages/knowledge-data/src/wallet-depth3';
/* CAN_EXECUTE has ONE definition (src/wallet-pipeline.ts);
 * re-exported here so depth-3 consumers read the same constant,
 * never a second copy. */
export { CAN_EXECUTE } from './wallet-pipeline';
