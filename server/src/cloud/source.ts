/**
 * Mirli Cloud's models as a model source. The catalog and the sign-in belong
 * to `CloudService`; this only presents them to `ModelManager`.
 */

import { ModelError } from "../errors.js";
import type { ModelSource } from "../models/source.js";
import type { GenerationModel } from "../models/types.js";
import type { CloudModel as CloudModelInfo } from "./contract.js";
import { CloudModel, type CloudContext } from "./model.js";

export interface CloudCatalog extends CloudContext {
  /** The models on offer right now; empty when Mirli Cloud is off. */
  offered(): readonly CloudModelInfo[];
}

export class CloudSource implements ModelSource {
  readonly name = "cloud";

  constructor(private readonly cloud: CloudCatalog) {}

  ids(): string[] {
    return this.cloud.offered().map((m) => m.id);
  }

  create(id: string): GenerationModel {
    const info = this.cloud.offered().find((m) => m.id === id);
    if (!info) throw new ModelError(`Mirli Cloud has no model '${id}'.`);
    return new CloudModel(info, this.cloud);
  }
}
