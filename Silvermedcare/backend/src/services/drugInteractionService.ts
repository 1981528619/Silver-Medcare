import { medicalModelService } from './medicalModelService';

class DrugInteractionService {
  async checkInteraction(
    drug1: string,
    drug2: string,
  ): Promise<{ canTakeTogether: boolean; message: string }> {
    return medicalModelService.checkDrugInteraction(drug1, drug2);
  }
}

export const drugInteractionService = new DrugInteractionService();
