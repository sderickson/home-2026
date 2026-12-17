<template>
  <div>
    <v-alert
      v-if="isArchived"
      type="info"
      variant="tonal"
      icon="mdi-archive-outline"
      class="mb-4 d-print-none"
    >
      {{ t(strings.archived_banner) }}
      <template v-if="showEdit" #append>
        <v-btn
          variant="text"
          :loading="archiveRecipeMutation.isPending.value"
          @click="setArchived(false)"
        >
          {{ t(strings.restore_recipe) }}
        </v-btn>
      </template>
    </v-alert>
    <v-card class="recipe-card paper">
      <RecipeContentPreview
        :recipe="props.recipe"
        :current-version="displayedVersion"
        :files="props.files"
        @click-image="expandedImageFile = $event"
      >
        <!-- Every recipe action lives in one overflow menu, so the header is
             only as tall as the title. Older versions are read-only: no menu. -->
        <template v-if="isViewingLatest" #tools>
          <v-menu location="bottom end">
            <template #activator="{ props: menuProps }">
              <v-btn
                v-bind="menuProps"
                icon="mdi-dots-vertical"
                variant="text"
                class="d-print-none"
                :aria-label="t(strings.recipe_actions)"
              />
            </template>
            <v-list density="comfortable">
              <v-list-item
                prepend-icon="mdi-link-variant"
                :title="t(strings.toolbar_get_share_link)"
                @click="copyShareLink"
              />
              <v-list-item
                v-if="showEdit"
                prepend-icon="mdi-pencil"
                :title="t(strings.toolbar_edit)"
                :to="recipeEditPath"
              />
              <template v-if="showFilesEdit">
                <v-list-item
                  prepend-icon="mdi-upload"
                  :title="t(strings.toolbar_upload_image)"
                  :disabled="filesFlow.uploadFileMutation.isPending.value"
                  @click="imageFileInputRef?.click()"
                />
                <v-list-item
                  prepend-icon="mdi-image-search"
                  :title="t(strings.toolbar_choose_unsplash)"
                  @click="unsplashPickerOpen = true"
                />
              </template>
              <v-list-item
                v-if="showEdit && !isArchived"
                prepend-icon="mdi-archive-outline"
                :title="t(strings.toolbar_archive)"
                :disabled="archiveRecipeMutation.isPending.value"
                @click="archiveRecipeDialogOpen = true"
              />
              <v-list-item
                v-if="showEdit && isArchived"
                prepend-icon="mdi-archive-arrow-up-outline"
                :title="t(strings.restore_recipe)"
                :disabled="archiveRecipeMutation.isPending.value"
                @click="setArchived(false)"
              />
              <v-list-item
                v-if="showEdit && showFilesEdit"
                prepend-icon="mdi-delete"
                base-color="error"
                :title="t(strings.toolbar_delete)"
                :disabled="deleteRecipeMutation.isPending.value"
                @click="deleteRecipeDialogOpen = true"
              />
            </v-list>
          </v-menu>
        </template>
        <template v-if="recipeMenus.length > 0" #stamp-start>
          <span>{{ t(strings.on_menus) }}</span>
          <template v-for="(menu, i) in recipeMenus" :key="menu.id">
            <span v-if="i > 0" aria-hidden="true">·</span>
            <router-link :to="menuPath(menu.id)" class="recipe-menu-link">
              {{ menu.name }}
            </router-link>
          </template>
        </template>
        <template v-if="displayedVersion" #stamp>
          <v-btn
            v-if="versionsNewestFirst.length > 1"
            icon="mdi-chevron-left"
            variant="text"
            size="x-small"
            class="d-print-none"
            :disabled="!canStepOlder"
            :aria-label="t(strings.older_version)"
            @click="stepVersion(1)"
          />
          <span>
            {{
              t(strings.version_stamp, {
                date: formatVersionDate(displayedVersion.createdAt),
              })
            }}
          </span>
          <v-btn
            v-if="versionsNewestFirst.length > 1"
            icon="mdi-chevron-right"
            variant="text"
            size="x-small"
            class="d-print-none"
            :disabled="isViewingLatest"
            :aria-label="t(strings.newer_version)"
            @click="stepVersion(-1)"
          />
        </template>
      </RecipeContentPreview>
    </v-card>

    <input
      v-if="showFilesEdit"
      :ref="
        (el) => {
          imageFileInputRef = el as HTMLInputElement | null;
        }
      "
      type="file"
      accept="image/*"
      class="d-none"
      @change="filesFlow.onFileInputChangeAndUpload"
    />

    <v-dialog
      v-model="expandedImageDialogOpen"
      max-width="90vw"
      max-height="90vh"
      transition="dialog-transition"
      @click:outside="expandedImageFile = null"
    >
      <v-card v-if="expandedImageFile" variant="flat" class="overflow-hidden">
        <v-img
          :src="expandedImageFile.downloadUrl"
          :alt="expandedImageFile.fileOriginalName"
          max-height="calc(90vh - 120px)"
          contain
        />
        <v-card-text
          v-if="expandedImageFile.unsplashAttribution"
          class="text-caption text-medium-emphasis py-2 px-3"
        >
          <i18n-t
            scope="global"
            :keypath="lookupTKey(strings.unsplash_photo_by)"
          >
            <template #name>
              <a
                :href="
                  expandedImageFile.unsplashAttribution.photographerProfileUrl
                "
                target="_blank"
                rel="noopener noreferrer"
                class="text-primary text-decoration-none"
              >
                {{ expandedImageFile.unsplashAttribution.photographerName }}
              </a>
            </template>
          </i18n-t>
          <a
            :href="expandedImageFile.unsplashAttribution.unsplashSourceUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="text-primary text-decoration-none ms-1"
          >
            on Unsplash
          </a>
        </v-card-text>
        <v-card-actions>
          <v-btn
            v-if="showFilesEdit"
            variant="text"
            color="error"
            prepend-icon="mdi-delete-outline"
            :disabled="filesFlow.deleteFileMutation.isPending.value"
            @click="removeExpandedImage"
          >
            {{ t(strings.remove_image) }}
          </v-btn>
          <v-spacer />
          <template v-if="imageFiles.length > 1">
            <v-btn
              icon="mdi-chevron-left"
              variant="text"
              :aria-label="t(strings.previous_image)"
              @click="stepExpandedImage(-1)"
            />
            <span class="font-mono text-muted">
              {{ expandedImageIndex + 1 }} / {{ imageFiles.length }}
            </span>
            <v-btn
              icon="mdi-chevron-right"
              variant="text"
              :aria-label="t(strings.next_image)"
              @click="stepExpandedImage(1)"
            />
            <v-spacer />
          </template>
          <v-btn variant="text" @click="expandedImageFile = null">
            {{ t(strings.close) }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <UnsplashPickerDialog
      v-model="unsplashPickerOpen"
      :recipe-id="props.recipe.id"
      :recipe-title="props.recipe.title"
    />

    <ConfirmDialog
      :model-value="deleteFileDialogOpen"
      :title="t(strings.delete_file)"
      :message="t(strings.delete_file_confirm)"
      :confirm-label="t(strings.delete_file)"
      :cancel-label="t(strings.cancel)"
      :loading="filesFlow.deleteFileMutation.isPending.value"
      @update:model-value="setDeleteFileDialogOpen"
      @confirm="filesFlow.doDeleteFile"
    />

    <ConfirmDialog
      v-model="archiveRecipeDialogOpen"
      :title="t(strings.archive_recipe)"
      :message="t(strings.archive_recipe_confirm)"
      :confirm-label="t(strings.archive_recipe)"
      :cancel-label="t(strings.cancel)"
      :loading="archiveRecipeMutation.isPending.value"
      @confirm="setArchived(true)"
    />

    <ConfirmDialog
      v-model="deleteRecipeDialogOpen"
      :title="t(strings.delete_recipe)"
      :message="t(strings.delete_recipe_confirm)"
      :confirm-label="t(strings.delete_recipe)"
      :cancel-label="t(strings.cancel)"
      :loading="deleteRecipeMutation.isPending.value"
      @confirm="doDeleteRecipe"
    />
  </div>
</template>

<script setup lang="ts">
import type {
  CollectionMember,
  Recipe,
  RecipeFileInfo,
  RecipeVersion,
} from "@sderickson/recipes-spec";
import { computed, ref, watch } from "vue";
import { useQuery } from "@tanstack/vue-query";
import { useRouter } from "vue-router";
import { recipe_detail_content as strings } from "./RecipeDetailContent.strings.ts";
import { appLinks } from "@sderickson/recipes-links";
import { constructPath, linkToHrefWithHost } from "@saflib/links";
import { showInfo } from "@saflib/vue/lib/snackbar";
import { useDetailFilesFlow } from "../../pages/recipes/detail/useDetailFilesFlow.ts";
import {
  listMenusQuery,
  RecipeContentPreview,
  useArchiveRecipeMutation,
  useDeleteRecipeMutation,
} from "@sderickson/recipes-sdk";
import { useReverseT } from "@sderickson/recipes-app-spa/i18n";
import { formatVersionDate } from "../../pages/recipes/detail/Detail.logic.ts";
import ConfirmDialog from "../../pages/recipes/detail/ConfirmDialog.vue";
import { menusContainingRecipe } from "../menus/menuPlacement.logic.ts";
import UnsplashPickerDialog from "../../pages/recipes/detail/UnsplashPickerDialog.vue";

export interface RecipeDetailContentProps {
  recipe: Recipe;
  currentVersion: RecipeVersion | null;
  collectionId: string;
  members: CollectionMember[];
  userEmail: string;
  versions: RecipeVersion[];
  files: RecipeFileInfo[];
}

const props = defineProps<RecipeDetailContentProps>();

const { t, lookupTKey } = useReverseT();
const router = useRouter();

const showEdit = computed(() => {
  const currentMember = props.members.find((m) => m.email === props.userEmail);
  return currentMember?.role === "editor" || currentMember?.role === "owner";
});
const showFilesEdit = computed(() => showEdit.value);

const recipeEditPath = computed(() =>
  constructPath(appLinks.recipesEdit, {
    params: { collectionId: props.collectionId, id: props.recipe.id },
  }),
);

const filesFlow = useDetailFilesFlow(computed(() => props.recipe.id));

// Not in the page loader: the menu line is extra and shouldn't hold up the recipe.
const menusQuery = useQuery(
  computed(() => listMenusQuery(props.collectionId)),
);
const recipeMenus = computed(() =>
  menusContainingRecipe(menusQuery.data.value?.menus ?? [], props.recipe.id),
);
function menuPath(menuId: string) {
  return constructPath(appLinks.menusDetail, {
    params: { collectionId: props.collectionId, id: menuId },
  });
}
const deleteRecipeMutation = useDeleteRecipeMutation();
const archiveRecipeMutation = useArchiveRecipeMutation();
const isArchived = computed(() => !!props.recipe.archivedAt);
const archiveRecipeDialogOpen = ref(false);

const deleteRecipeDialogOpen = ref(false);
const unsplashPickerOpen = ref(false);
const imageFileInputRef = ref<HTMLInputElement | null>(null);
const expandedImageFile = ref<RecipeFileInfo | null>(null);

const expandedImageDialogOpen = computed({
  get: () => expandedImageFile.value != null,
  set: (v) => {
    if (!v) expandedImageFile.value = null;
  },
});

const imageFiles = computed(() =>
  props.files.filter((f) => (f.mimetype ?? "").startsWith("image/")),
);

const expandedImageIndex = computed(() =>
  imageFiles.value.findIndex((f) => f.id === expandedImageFile.value?.id),
);

/** Page through the recipe's images in the viewer (wraps around). */
function stepExpandedImage(delta: number) {
  const n = imageFiles.value.length;
  if (n === 0) return;
  expandedImageFile.value =
    imageFiles.value[(expandedImageIndex.value + delta + n) % n] ?? null;
}

const versionsNewestFirst = computed(() => [...props.versions].reverse());

/** Which version is shown: 0 is the latest, higher numbers are older. */
const versionIndex = ref(0);
const isViewingLatest = computed(() => versionIndex.value === 0);
const canStepOlder = computed(
  () => versionIndex.value < versionsNewestFirst.value.length - 1,
);
const displayedVersion = computed(() =>
  isViewingLatest.value
    ? props.currentVersion
    : (versionsNewestFirst.value[versionIndex.value] ?? props.currentVersion),
);

/** +1 steps to an older version, -1 to a newer one. */
function stepVersion(delta: number) {
  const max = versionsNewestFirst.value.length - 1;
  versionIndex.value = Math.min(max, Math.max(0, versionIndex.value + delta));
}

// Back to the latest whenever the recipe or its version list changes.
watch(
  () => [props.recipe.id, props.versions.length],
  () => {
    versionIndex.value = 0;
  },
);

const deleteFileDialogOpen = filesFlow.deleteFileDialogOpen;

function setDeleteFileDialogOpen(v: boolean) {
  deleteFileDialogOpen.value = v;
}

function removeExpandedImage() {
  const file = expandedImageFile.value;
  if (!file) return;
  expandedImageFile.value = null;
  filesFlow.confirmDeleteFile(file);
}

async function copyShareLink() {
  const href = linkToHrefWithHost(appLinks.shareRecipes, {
    params: { id: props.recipe.id },
  });
  await navigator.clipboard.writeText(href);
  showInfo(t(strings.link_copied));
}

async function setArchived(archived: boolean) {
  const { removedFromMenus } = await archiveRecipeMutation.mutateAsync({
    id: props.recipe.id,
    archived,
  });
  archiveRecipeDialogOpen.value = false;
  if (!archived) {
    showInfo(t(strings.restored));
    return;
  }
  showInfo(
    removedFromMenus.length > 0
      ? t(strings.archived_from_menus, {
          menus: removedFromMenus.map((m) => m.name).join(", "),
        })
      : t(strings.archived),
  );
  await router.push(
    constructPath(appLinks.collectionsDetail, {
      params: { collectionId: props.collectionId },
    }),
  );
}

async function doDeleteRecipe() {
  await deleteRecipeMutation.mutateAsync(props.recipe.id);
  deleteRecipeDialogOpen.value = false;
  await router.push(
    constructPath(appLinks.collectionsDetail, {
      params: { collectionId: props.collectionId },
    }),
  );
}

watch(
  () => filesFlow.uploadFileMutation.isPending.value,
  (pending, wasPending) => {
    if (wasPending && !pending && imageFileInputRef.value) {
      imageFileInputRef.value.value = "";
    }
  },
);
</script>

<style scoped>
/* Menu names in the header's bottom-left line: quiet until hovered. */
.recipe-menu-link {
  color: inherit;
  text-decoration: none;
}
.recipe-menu-link:hover,
.recipe-menu-link:focus-visible {
  color: rgb(var(--v-theme-primary));
  text-decoration: underline;
}

.recipe-card {
  box-shadow:
    0 1px 0 rgba(0, 0, 0, 0.05),
    0 24px 44px -30px rgba(40, 30, 10, 0.6);
}
</style>
